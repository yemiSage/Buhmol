import type { z } from 'zod'

import { addDays, daysInclusive, eachDay, rangesOverlap, todayInLagos } from '@/lib/dates'
import { apiError } from '@/lib/errors'
import { quoteTotal } from '@/lib/pricing'
import type { Booking, DayAvailability, Location, User } from '@/types/domain'

import type {
  AuthService,
  AvailabilityService,
  BookingsService,
  LocationsService,
  PricingService,
  Services,
  SettingsService,
} from '../contracts'
import { cancelBookingSchema, locationInputSchema, signInSchema } from '../contracts/schemas'
import { getDb, persist } from './db'
import { queryCollection } from './query'
import { consumesCapacity } from './seed/bookings'
import { MOCK_PASSWORD } from './seed/people'
import {
  currentUser,
  endSession,
  isStaff,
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

const auth: AuthService = {
  getSession: () =>
    simulate(() => {
      const user = currentUser()
      return user
        ? { user, expiresAt: new Date(Date.now() + SESSION_HOURS * 3_600_000).toISOString() }
        : null
    }),

  signIn: (input) =>
    simulate(() => {
      const { email, password } = validate(signInSchema, input)
      const user = getDb().users.find((u) => u.email.toLowerCase() === email.toLowerCase())
      if (!user || password !== MOCK_PASSWORD) {
        throw apiError('UNAUTHENTICATED', 'Email or password is incorrect.')
      }
      if (user.status === 'suspended') {
        throw apiError('ACCOUNT_SUSPENDED', 'This account is suspended. Contact Buhmol support.')
      }
      startSession(user.id)
      return { user, expiresAt: new Date(Date.now() + SESSION_HOURS * 3_600_000).toISOString() }
    }),

  signOut: () => simulate(() => endSession()),
}

// ------------------------------------------------------------------------------------ Locations

const locations: LocationsService = {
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
        total,
        currency: 'NGN' as const,
      }
    }),
}

// ------------------------------------------------------------------------------------ Bookings

const bookings: BookingsService = {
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

  get: (id) =>
    simulate(() => {
      const user = requireUser()
      expireLapsedHolds()
      const booking = getDb().bookings.find((b) => b.id === id)
      // Not found and not yours look the same, so references can't be probed.
      if (!booking || !canSeeBooking(user, booking))
        throw apiError('NOT_FOUND', 'That booking does not exist.')
      return booking
    }),

  cancel: (id, reason) =>
    simulate(() => {
      const user = requireUser()
      const booking = getDb().bookings.find((b) => b.id === id)
      if (!booking || !canSeeBooking(user, booking))
        throw apiError('NOT_FOUND', 'That booking does not exist.')

      const staff = isStaff(user)
      if (staff) validate(cancelBookingSchema, { reason })
      if (user.companyRole === 'member')
        throw apiError('FORBIDDEN', 'Ask a company Owner or Manager to cancel this booking.')
      if (['completed', 'cancelled', 'expired'].includes(booking.status)) {
        throw apiError('CONFLICT', `This booking is already ${booking.status}.`)
      }
      if (booking.status === 'live' && !staff) {
        throw apiError(
          'CONFLICT',
          'Live bookings can only be cancelled by Buhmol. Contact support.',
        )
      }

      const { cancellationCutoffDays, refundRule } = getDb().settings
      const cutoff = addDays(booking.startDate, -cancellationCutoffDays)
      if (!staff && todayInLagos() > cutoff) {
        throw apiError(
          'CONFLICT',
          `Bookings can be cancelled up to ${cancellationCutoffDays} days before the start date.`,
        )
      }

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

export const mockServices: Services = { auth, locations, pricing, availability, bookings, settings }
