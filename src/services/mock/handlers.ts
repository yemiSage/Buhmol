import type { z } from 'zod'

import { addDays, daysInclusive, eachDay, rangesOverlap, todayInLagos } from '@/lib/dates'
import { apiError } from '@/lib/errors'
import { validMockupCorners } from '@/lib/mockup-templates'
import { formatNumber } from '@/lib/money'
import { DESIGN_ASSISTANCE_FEE, quoteTotal, SLOT_PACKAGES } from '@/lib/pricing'
import type { Ad, Booking, Company, DayAvailability, Location, User } from '@/types/domain'

import type {
  AuthService,
  CancellationTerms,
  AvailabilityService,
  BookingsService,
  LocationsService,
  PricingService,
  Services,
  SettingsService,
} from '../contracts'
import {
  cancelBookingSchema,
  createBookingSchema,
  updateProfileSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  locationInputSchema,
  locationMockupSchema,
  registerSchema,
  resetPasswordSchema,
  signInSchema,
} from '../contracts/schemas'
import { getDb, type MockEmailToken, persist } from './db'
import { queryCollection } from './query'
import { receiptPdf } from './receipt-pdf'
import { consumesCapacity } from './seed/bookings'
import { MOCK_PASSWORD } from './seed/people'
import {
  currentUser,
  rememberedAccounts,
  activateAccount,
  endSession,
  isStaff,
  readToken,
  requireUser,
  SESSION_HOURS,
  startSession,
} from './session'
import { simulate } from './simulate'

/** Turns a failed zod parse into the API's VALIDATION_ERROR shape. */
function validate<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
  const result = schema.safeParse(input)
  if (result.success) return result.data
  const fieldErrors: Record<string, string> = {}
  for (const issue of result.error.issues) {
    fieldErrors[issue.path.join('.')] ??= issue.message
  }
  throw apiError('VALIDATION_ERROR', 'Some details need fixing.', fieldErrors)
}

const nowIso = () => new Date().toISOString()

/** Pending holds lapse on read, the way a server job would expire them. */
function expireLapsedHolds() {
  const now = Date.now()
  let changed = false
  for (const booking of getDb().bookings) {
    if (
      booking.status === 'pending_payment' &&
      booking.holdExpiresAt &&
      Date.parse(booking.holdExpiresAt) <= now
    ) {
      booking.status = 'expired'
      booking.holdExpiresAt = null
      booking.history.push({ status: 'expired', at: nowIso(), by: 'system', note: null })
      booking.updatedAt = nowIso()
      changed = true
    }
  }
  if (changed) persist()
}

function findLocation(id: string): Location {
  const location = getDb().locations.find((l) => l.id === id)
  if (!location) throw apiError('NOT_FOUND', 'That location does not exist.')
  return location
}

function canSeeBooking(user: User, booking: Booking) {
  if (isStaff(user)) return true
  return (
    booking.ownerId === user.id || (user.companyId !== null && booking.ownerId === user.companyId)
  )
}

// ------------------------------------------------------------------------------------ Auth

const sessionFor = (user: User) => ({
  user,
  expiresAt: new Date(Date.now() + SESSION_HOURS * 3_600_000).toISOString(),
})

/** "08031234567", "8031234567" or "+2348031234567" -> "+234 803 123 4567", as seed data stores it. */
function formatPhone(phone: string) {
  const local = phone.replace(/^\+234|^0/, '')
  return `+234 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`
}

const newId = (prefix: string) => `${prefix}_${crypto.randomUUID().slice(0, 8)}`

const TOKEN_HOURS = { verify_email: 24, reset_password: 1 }
/** Minimum gap between two emails of the same kind to one person. */
const RESEND_SECONDS = 60

function lastEmail(kind: MockEmailToken['kind'], userId: string) {
  return getDb()
    .emailTokens.filter((t) => t.kind === kind && t.userId === userId)
    .at(-1)
}

/** "Sends" a one-time link. Earlier unused links of the same kind stop working. */
function sendEmailToken(kind: MockEmailToken['kind'], user: User) {
  const db = getDb()
  const now = Date.now()
  for (const t of db.emailTokens) {
    if (t.kind === kind && t.userId === user.id && !t.usedAt) t.usedAt = new Date(now).toISOString()
  }
  db.emailTokens.push({
    token: crypto.randomUUID(),
    kind,
    userId: user.id,
    email: user.email,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + TOKEN_HOURS[kind] * 3_600_000).toISOString(),
    usedAt: null,
  })
}

function redeemEmailToken(kind: MockEmailToken['kind'], token: string): User {
  const db = getDb()
  const record = db.emailTokens.find((t) => t.kind === kind && t.token === token)
  const user = record && db.users.find((u) => u.id === record.userId)
  if (!record || !user || record.usedAt || Date.parse(record.expiresAt) <= Date.now()) {
    throw apiError('TOKEN_INVALID', 'This link has expired or was already used.')
  }
  record.usedAt = nowIso()
  return user
}

const auth: AuthService = {
  updateProfile: (input) =>
    simulate(() => {
      const user = requireUser()
      const data = validate(updateProfileSchema, input)
      if (data.phone) data.phone = formatPhone(data.phone)
      Object.assign(user, data)
      persist()
      return user
    }),
  changePassword: (input) =>
    simulate(() => {
      const user = requireUser()
      const data = validate(changePasswordSchema, input)
      if (data.currentPassword !== (getDb().passwords[user.id] ?? MOCK_PASSWORD))
        throw apiError('VALIDATION_ERROR', 'Check your current password.', {
          currentPassword: 'This password is incorrect',
        })
      getDb().passwords[user.id] = data.password
      const active = readToken()
      for (const [token, userId] of Object.entries(getDb().sessions))
        if (userId === user.id && token !== active) delete getDb().sessions[token]
      persist()
    }),
  getSession: () =>
    simulate(() => {
      const user = currentUser()
      return user ? sessionFor(user) : null
    }),

  signIn: (input) =>
    simulate(() => {
      const { email, password } = validate(signInSchema, input)
      const user = getDb().users.find((u) => u.email.toLowerCase() === email.toLowerCase())
      if (!user || password !== (getDb().passwords[user.id] ?? MOCK_PASSWORD)) {
        throw apiError('UNAUTHENTICATED', 'Email or password is incorrect.')
      }
      if (user.status === 'suspended') {
        throw apiError('ACCOUNT_SUSPENDED', 'This account is suspended. Contact Buhmol support.')
      }
      startSession(user.id)
      return sessionFor(user)
    }),

  signOut: () => simulate(() => endSession()),
  listAccounts: () =>
    simulate(() => {
      requireUser()
      return rememberedAccounts()
    }),
  switchAccount: (userId) =>
    simulate(() => {
      requireUser()
      return sessionFor(activateAccount(userId))
    }),

  register: (input) =>
    simulate(() => {
      const data = validate(registerSchema, input)
      const db = getDb()
      const email = data.email.trim().toLowerCase()
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        throw apiError('VALIDATION_ERROR', 'Some details need fixing.', {
          email: 'An account with this email already exists. Sign in instead.',
        })
      }
      const createdAt = nowIso()
      const phone = formatPhone(data.phone)
      let company: Company | null = null
      if (data.accountType === 'company') {
        company = {
          id: newId('cmp'),
          name: data.companyName,
          cacNumber: null,
          email,
          phone,
          address: '',
          status: 'active',
          createdAt,
        }
        db.companies.push(company)
      }
      const user: User = {
        id: newId('usr'),
        name: data.name,
        email,
        phone,
        role: 'customer',
        accountType: data.accountType,
        companyId: company?.id ?? null,
        companyRole: company ? 'owner' : null,
        emailVerified: false,
        status: 'active',
        createdAt,
      }
      db.users.push(user)
      db.passwords[user.id] = data.password
      sendEmailToken('verify_email', user)
      startSession(user.id)
      persist()
      return sessionFor(user)
    }),

  verifyEmail: (token) =>
    simulate(() => {
      const user = redeemEmailToken('verify_email', token)
      user.emailVerified = true
      persist()
      return user
    }),

  resendVerification: () =>
    simulate(() => {
      const user = requireUser()
      if (user.emailVerified) return
      const last = lastEmail('verify_email', user.id)
      if (last && Date.now() - Date.parse(last.createdAt) < RESEND_SECONDS * 1000) {
        throw apiError('RATE_LIMITED', 'We just sent one. Wait a minute before asking again.')
      }
      sendEmailToken('verify_email', user)
      persist()
    }),

  requestPasswordReset: (input) =>
    simulate(() => {
      const { email } = validate(forgotPasswordSchema, input)
      const user = getDb().users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.status === 'active',
      )
      if (!user) return
      const last = lastEmail('reset_password', user.id)
      // Rate limited quietly: an error here would reveal that the account exists.
      if (last && Date.now() - Date.parse(last.createdAt) < RESEND_SECONDS * 1000) return
      sendEmailToken('reset_password', user)
      persist()
    }),

  resetPassword: (input) =>
    simulate(() => {
      const { token, password } = validate(resetPasswordSchema, input)
      const user = redeemEmailToken('reset_password', token)
      const db = getDb()
      db.passwords[user.id] = password
      for (const [key, userId] of Object.entries(db.sessions)) {
        if (userId === user.id) delete db.sessions[key]
      }
      persist()
    }),
}

// ------------------------------------------------------------------------------------ Locations

const locations: LocationsService = {
  updateMockup: (id, input) =>
    simulate(() => {
      requireUser('admin', 'super_admin')
      const location = findLocation(id)
      const data = validate(locationMockupSchema, input)
      if (!validMockupCorners(data.screenCorners))
        throw apiError(
          'VALIDATION_ERROR',
          'Mark the screen corners clockwise: top-left, top-right, bottom-right, bottom-left.',
        )
      if (data.mediaKey && !data.mediaKey.startsWith(`template:${id}:`))
        throw apiError('VALIDATION_ERROR', 'This image does not belong to this mockup template.')
      location.mockup = data
      location.updatedAt = nowIso()
      persist()
      return location
    }),
  list: (params = {}) =>
    simulate(() => {
      const staff = isStaff(currentUser())
      const visible = getDb().locations.filter((l) => staff || l.status !== 'inactive')
      return queryCollection(visible, params, {
        searchFields: [(l) => l.name, (l) => l.area, (l) => l.address],
        filter: (l, f) => !f.status?.length || f.status.includes(l.status),
        sortAccessors: {
          name: (l) => l.name.toLowerCase(),
          area: (l) => l.area.toLowerCase(),
          status: (l) => l.status,
          createdAt: (l) => l.createdAt,
        },
        defaultSort: { field: 'name', direction: 'asc' },
      })
    }),

  getBySlug: (slug) =>
    simulate(() => {
      const location = getDb().locations.find((l) => l.slug === slug)
      if (!location || (location.status === 'inactive' && !isStaff(currentUser()))) {
        throw apiError('NOT_FOUND', 'That location does not exist.')
      }
      return location
    }),

  create: (input) =>
    simulate(() => {
      requireUser('admin', 'super_admin')
      const data = validate(locationInputSchema, input)
      const slug = data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
      if (getDb().locations.some((l) => l.slug === slug)) {
        throw apiError('CONFLICT', 'A location with this name already exists.', {
          name: 'Choose a different name',
        })
      }
      const location: Location = {
        ...data,
        id: `loc_${crypto.randomUUID().slice(0, 8)}`,
        slug,
        photos: [],
        fromPricePerMonth: 187_500_000,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      }
      getDb().locations.push(location)
      persist()
      return location
    }),

  update: (id, input) =>
    simulate(() => {
      requireUser('admin', 'super_admin')
      const location = findLocation(id)
      const data = validate(locationInputSchema.partial(), input)
      Object.assign(location, data, { updatedAt: nowIso() })
      persist()
      return location
    }),
}

// ------------------------------------------------------------------------------------ Availability and pricing

function availabilityFor(locationId: string, from: string, to: string): DayAvailability[] {
  const db = getDb()
  const location = findLocation(locationId)
  const now = new Date()
  return eachDay(from, to).map((date) => {
    let booked = 0
    let held = 0
    for (const b of db.bookings) {
      if (b.locationId !== locationId || date < b.startDate || date > b.endDate) continue
      const use = consumesCapacity(b, now)
      if (use === 'booked') booked += b.slots
      if (use === 'held') held += b.slots
    }
    const blocked = db.blockedPeriods
      .filter(
        (p) => p.locationId === locationId && rangesOverlap(p.startDate, p.endDate, date, date),
      )
      .reduce((sum, p) => sum + p.slots, 0)
    const capacity = location.slotCapacity
    return {
      date,
      capacity,
      booked,
      held,
      blocked,
      free: Math.max(capacity - booked - held - blocked, 0),
    }
  })
}

const availability: AvailabilityService = {
  getRange: (locationId, from, to) =>
    simulate(() => {
      if (to < from)
        throw apiError('VALIDATION_ERROR', 'The end date is before the start date.', {
          to: 'Pick a later date',
        })
      if (daysInclusive(from, to) > 120)
        throw apiError('VALIDATION_ERROR', 'Ask for 120 days or fewer at a time.')
      expireLapsedHolds()
      return availabilityFor(locationId, from, to)
    }),
}

const pricing: PricingService = {
  getForLocation: (locationId) =>
    simulate(() => {
      findLocation(locationId)
      const record = getDb().pricing.find((p) => p.locationId === locationId)
      if (!record) throw apiError('NOT_FOUND', 'No pricing set for this location yet.')
      return record
    }),

  quote: (request) =>
    simulate(() => {
      const location = findLocation(request.locationId)
      if (location.status !== 'active') {
        throw apiError('CONFLICT', 'This location is not taking bookings yet.')
      }
      const today = todayInLagos()
      const fieldErrors: Record<string, string> = {}
      if (request.startDate < today) fieldErrors.startDate = 'Start date must be today or later'
      if (request.endDate < request.startDate)
        fieldErrors.endDate = 'End date must be on or after the start date'
      if (request.startDate > addDays(today, 365))
        fieldErrors.startDate = 'Bookings open up to 12 months ahead'
      if (Object.keys(fieldErrors).length)
        throw apiError('VALIDATION_ERROR', 'Check the dates.', fieldErrors)

      const record = getDb().pricing.find((p) => p.locationId === location.id)!
      const pkg = record.packages.find((p) => p.code === request.packageCode)
      if (!pkg)
        throw apiError('VALIDATION_ERROR', 'Choose a package.', { packageCode: 'Choose a package' })

      const { days, tier, dailyRatePerSlot, total } = quoteTotal(
        request.startDate,
        request.endDate,
        pkg.slots,
        record.durations,
      )
      return {
        locationId: location.id,
        packageCode: pkg.code,
        slots: pkg.slots,
        startDate: request.startDate,
        endDate: request.endDate,
        days,
        dailyRatePerSlot,
        appliedTier: tier,
        screenTotal: total,
        designFee: request.designAssistance ? DESIGN_ASSISTANCE_FEE : 0,
        total: total + (request.designAssistance ? DESIGN_ASSISTANCE_FEE : 0),
        currency: 'NGN' as const,
      }
    }),
}

// ------------------------------------------------------------------------------------ Bookings

function findVisibleBooking(user: User, id: string): Booking {
  expireLapsedHolds()
  const booking = getDb().bookings.find((b) => b.id === id)
  // Not found and not yours look the same, so references can't be probed.
  if (!booking || !canSeeBooking(user, booking)) {
    throw apiError('NOT_FOUND', 'That booking does not exist.')
  }
  return booking
}

/** The cancellation rules (PRD 4.4 and 6.4), shared by the terms preview and the cancel itself. */
function cancellationTerms(user: User, booking: Booking): CancellationTerms {
  const { cancellationCutoffDays, refundRule, partialRefundShare } = getDb().settings
  const staff = isStaff(user)
  const lastDay = addDays(booking.startDate, -cancellationCutoffDays)
  const paid = booking.paymentStatus === 'paid'
  const refund = !paid
    ? 0
    : refundRule === 'full'
      ? booking.total
      : refundRule === 'partial'
        ? Math.round(booking.total * partialRefundShare)
        : 0

  let blockedReason: string | null = null
  if (user.companyRole === 'member') {
    blockedReason = 'Only company Owners and Managers can cancel bookings.'
  } else if (booking.status === 'completed' || booking.status === 'expired') {
    blockedReason = `This booking has ${booking.status === 'completed' ? 'finished' : 'expired'}.`
  } else if (booking.status === 'cancelled') {
    blockedReason = 'This booking is already cancelled.'
  } else if (booking.status === 'live' && !staff) {
    blockedReason = 'Live bookings can only be cancelled by Buhmol. Contact support.'
  } else if (!staff && paid && todayInLagos() > lastDay) {
    blockedReason = `Bookings can be cancelled up to ${cancellationCutoffDays} days before the start date.`
  }
  return { allowed: blockedReason === null, blockedReason, lastDay, refund, refundRule }
}

const bookings: BookingsService = {
  create: async (input) => {
    input = validate(createBookingSchema, input)
    const quoted = await pricing.quote({
      ...input,
      designAssistance: input.creative.kind === 'design',
    })
    return simulate(() => {
      const user = requireUser('customer')
      if (!user.emailVerified)
        throw apiError('FORBIDDEN', 'Confirm your email before booking a screen.')
      const existing = getDb().bookings.find(
        (b) => b.createdBy === user.id && b.creationKey === input.requestKey,
      )
      if (existing) return existing
      if (!input.requestKey || daysInclusive(input.startDate, input.endDate) > 120)
        throw apiError('VALIDATION_ERROR', 'Choose a booking of 120 days or fewer.')
      const creative = input.creative
      if (creative.kind === 'design') {
        if (creative.brief.trim().length < 20 || creative.brief.length > 3000)
          throw apiError('VALIDATION_ERROR', 'Tell us about your design in 20 to 3,000 characters.')
      } else if (
        creative.kind !== 'upload' ||
        !['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'].includes(
          creative.mimeType,
        ) ||
        creative.sizeBytes <= 0 ||
        creative.sizeBytes > 50 * 1024 * 1024 ||
        !creative.mediaKey.startsWith(`${user.id}:`) ||
        !Number.isFinite(creative.width) ||
        !Number.isFinite(creative.height) ||
        creative.width <= 0 ||
        creative.height <= 0 ||
        !Number.isFinite(creative.durationSeconds) ||
        creative.durationSeconds <= 0 ||
        creative.durationSeconds > 15.1
      ) {
        throw apiError(
          'VALIDATION_ERROR',
          'Upload a supported image or a video up to 15 seconds and 50 MB.',
        )
      }
      expireLapsedHolds()
      if (
        availabilityFor(input.locationId, input.startDate, input.endDate).some(
          (day) => day.free < quoted.slots,
        )
      )
        throw apiError(
          'SLOTS_UNAVAILABLE',
          'Some of these dates no longer have enough slots. Choose different dates or a smaller package.',
        )
      const now = nowIso()
      const location = findLocation(input.locationId)
      const company = getDb().companies.find((c) => c.id === user.companyId)
      const booking: Booking = {
        id: `bkg_${crypto.randomUUID()}`,
        reference: `BHM-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
        locationId: location.id,
        locationName: location.name,
        packageCode: quoted.packageCode,
        slots: quoted.slots,
        startDate: quoted.startDate,
        endDate: quoted.endDate,
        status: 'pending_payment',
        paymentStatus: 'unpaid',
        total: quoted.total,
        ownerType: company ? 'company' : 'individual',
        ownerId: company?.id ?? user.id,
        ownerName: company?.name ?? user.name,
        createdBy: user.id,
        createdByName: user.name,
        creationKey: input.requestKey,
        holdExpiresAt: new Date(Date.now() + getDb().settings.holdMinutes * 60_000).toISOString(),
        currentAdId: null,
        rejectionReason: null,
        rejectionNote: null,
        cancellationReason: null,
        history: [
          {
            status: 'pending_payment',
            at: now,
            by: user.id,
            note:
              creative.kind === 'design'
                ? 'Booking created with design assistance. Awaiting payment.'
                : 'Booking created. Awaiting payment.',
          },
        ],
        createdAt: now,
        updatedAt: now,
      }
      if (creative.kind === 'design')
        booking.designRequest = { brief: creative.brief.trim(), fee: DESIGN_ASSISTANCE_FEE }
      else {
        const ad: Ad = {
          id: `ad_${crypto.randomUUID()}`,
          bookingId: booking.id,
          fileName: creative.fileName,
          mediaType: creative.mimeType.startsWith('video/') ? 'video' : 'image',
          mimeType: creative.mimeType,
          sizeBytes: creative.sizeBytes,
          width: creative.width,
          height: creative.height,
          durationSeconds: creative.durationSeconds,
          previewUrl: '',
          localMediaKey: creative.mediaKey,
          reviewStatus: 'awaiting_review',
          screening: null,
          version: 1,
          uploadedAt: now,
        }
        getDb().ads.push(ad)
        booking.currentAdId = ad.id
      }
      getDb().bookings.push(booking)
      persist()
      return booking
    })
  },
  list: (params = {}) =>
    simulate(() => {
      const user = requireUser()
      expireLapsedHolds()
      const visible = getDb().bookings.filter((b) => canSeeBooking(user, b))
      return queryCollection(visible, params, {
        searchFields: [
          (b) => b.reference,
          (b) => b.ownerName,
          (b) => b.locationName,
          (b) => b.createdByName,
        ],
        filter: (b, f) =>
          (!f.status?.length || f.status.includes(b.status)) &&
          (!f.locationId || b.locationId === f.locationId) &&
          (!f.from || !f.to || rangesOverlap(b.startDate, b.endDate, f.from, f.to)),
        sortAccessors: {
          createdAt: (b) => b.createdAt,
          startDate: (b) => b.startDate,
          total: (b) => b.total,
          status: (b) => b.status,
          reference: (b) => b.reference,
        },
        defaultSort: { field: 'createdAt', direction: 'desc' },
      })
    }),

  get: (id) => simulate(() => findVisibleBooking(requireUser(), id)),

  getCancellationTerms: (id) =>
    simulate(() => {
      const user = requireUser()
      return cancellationTerms(user, findVisibleBooking(user, id))
    }),

  cancel: (id, reason) =>
    simulate(() => {
      const user = requireUser()
      const booking = findVisibleBooking(user, id)
      const staff = isStaff(user)
      if (staff) validate(cancelBookingSchema, { reason })
      const terms = cancellationTerms(user, booking)
      if (!terms.allowed) {
        throw apiError(
          user.companyRole === 'member' ? 'FORBIDDEN' : 'CONFLICT',
          terms.blockedReason ?? '',
        )
      }

      const { refundRule } = getDb().settings
      const wasPaid = booking.paymentStatus === 'paid'
      booking.status = 'cancelled'
      booking.holdExpiresAt = null
      booking.cancellationReason = reason.trim() || null
      booking.paymentStatus = !wasPaid
        ? booking.paymentStatus
        : refundRule === 'none'
          ? 'paid'
          : refundRule === 'partial'
            ? 'partially_refunded'
            : 'refunded'
      booking.history.push({
        status: 'cancelled',
        at: nowIso(),
        by: user.id,
        note: booking.cancellationReason,
      })
      booking.updatedAt = nowIso()
      persist()
      return booking
    }),

  listAds: (id) =>
    simulate(() => {
      const user = requireUser()
      const booking = findVisibleBooking(user, id)
      return getDb()
        .ads.filter((ad) => ad.bookingId === booking.id)
        .sort((a, b) => b.version - a.version)
    }),

  getReceipt: (id) =>
    simulate(() => {
      const user = requireUser()
      const booking = findVisibleBooking(user, id)
      if (booking.paymentStatus === 'unpaid' || booking.paymentStatus === 'failed') {
        throw apiError('CONFLICT', 'There is no receipt until the booking is paid.')
      }
      const paidAt =
        booking.history.find((e) => e.status === 'awaiting_review')?.at ?? booking.createdAt
      const pkg = SLOT_PACKAGES.find((p) => p.code === booking.packageCode)
      const url = receiptPdf(
        `Receipt ${booking.reference}`,
        [
          { label: 'Billed to', value: booking.ownerName },
          { label: 'Location', value: booking.locationName },
          { label: 'Dates', value: `${booking.startDate} to ${booking.endDate}` },
          {
            label: 'Package',
            value: `${pkg?.name ?? booking.packageCode}, ${booking.slots} of 8 slots`,
          },
          { label: 'Paid on', value: paidAt.slice(0, 10) },
          { label: 'Amount paid', value: `NGN ${formatNumber(booking.total / 100)}` },
          { label: 'Payment status', value: booking.paymentStatus.replace('_', ' ') },
        ],
        'Sample receipt from the Buhmol mock backend. Not a tax document.',
      )
      return { url, fileName: `buhmol-receipt-${booking.reference}.pdf` }
    }),
}

// ------------------------------------------------------------------------------------ Settings

const settings: SettingsService = {
  get: () =>
    simulate(() => {
      requireUser('admin', 'super_admin')
      return getDb().settings
    }),

  update: (patch) =>
    simulate(() => {
      const user = requireUser('super_admin')
      const fieldErrors: Record<string, string> = {}
      if (
        patch.aiScoreThreshold !== undefined &&
        (patch.aiScoreThreshold < 0 || patch.aiScoreThreshold > 1)
      ) {
        fieldErrors.aiScoreThreshold = 'Use a value from 0 to 1'
      }
      if (patch.holdMinutes !== undefined && (patch.holdMinutes < 5 || patch.holdMinutes > 60)) {
        fieldErrors.holdMinutes = 'Use 5 to 60 minutes'
      }
      if (Object.keys(fieldErrors).length)
        throw apiError('VALIDATION_ERROR', 'Some settings need fixing.', fieldErrors)
      Object.assign(getDb().settings, patch, { updatedAt: nowIso(), updatedBy: user.id })
      persist()
      return getDb().settings
    }),
}

const payments: Services['payments'] = {
  checkout: (bookingId, method) =>
    simulate(() => {
      const user = requireUser('customer')
      const booking = findVisibleBooking(user, bookingId)
      if (!['card', 'bank_transfer', 'ussd'].includes(method))
        throw apiError('VALIDATION_ERROR', 'Choose a payment method.')
      if (booking.paymentStatus === 'paid') return { booking }
      if (booking.designRequest?.fee === null)
        throw apiError(
          'CONFLICT',
          'Your design fee needs to be quoted and accepted before payment.',
        )
      if (
        booking.status !== 'pending_payment' ||
        !booking.holdExpiresAt ||
        Date.parse(booking.holdExpiresAt) <= Date.now()
      )
        throw apiError(
          'HOLD_EXPIRED',
          'This hold has expired. Start a new booking to check availability again.',
        )
      booking.paymentStatus = 'paid'
      booking.paymentMethod = method
      booking.paidAt = nowIso()
      booking.status = 'awaiting_review'
      booking.holdExpiresAt = null
      booking.updatedAt = nowIso()
      booking.history.push({
        status: 'awaiting_review',
        at: nowIso(),
        by: user.id,
        note: 'Demo payment completed. Ad awaiting review.',
      })
      persist()
      return { booking }
    }),
}

export const mockServices: Services = {
  auth,
  locations,
  pricing,
  availability,
  bookings,
  settings,
  payments,
}
