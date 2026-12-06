import { addDays, eachDay } from '@/lib/dates'
import { DEFAULT_DURATION_PRICES, quoteTotal, SLOT_PACKAGES } from '@/lib/pricing'
import type { Booking, BookingStatus, BookingStatusEvent, Location, User } from '@/types/domain'

import { seedBlockedPeriods } from './locations'
import { seedCompanies } from './people'

/** Small deterministic PRNG, so every fresh seed produces the same dataset. */
function createRandom(seed: number) {
  let state = seed
  return () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const CONSUMING: BookingStatus[] = [
  'pending_payment',
  'awaiting_review',
  'approved',
  'scheduled',
  'live',
  'rejected',
]

/** Statuses on the path to `final`, for a believable history. */
function pathTo(final: BookingStatus): BookingStatus[] {
  switch (final) {
    case 'pending_payment':
      return ['pending_payment']
    case 'expired':
      return ['pending_payment', 'expired']
    case 'awaiting_review':
      return ['pending_payment', 'awaiting_review']
    case 'rejected':
      return ['pending_payment', 'awaiting_review', 'rejected']
    case 'approved':
      return ['pending_payment', 'awaiting_review', 'approved']
    case 'scheduled':
      return ['pending_payment', 'awaiting_review', 'approved', 'scheduled']
    case 'live':
      return ['pending_payment', 'awaiting_review', 'approved', 'scheduled', 'live']
    case 'completed':
      return ['pending_payment', 'awaiting_review', 'approved', 'scheduled', 'live', 'completed']
    case 'cancelled':
      return ['pending_payment', 'awaiting_review', 'approved', 'scheduled', 'cancelled']
  }
}

const REJECTION_REASONS = [
  ['Text too small to read', 'Increase the headline to at least 120px tall at 1920 × 640.'],
  [
    'Restricted category: alcohol',
    'Alcohol ads need the age disclaimer shown for the full duration.',
  ],
] as const

interface Owner {
  type: 'individual' | 'company'
  id: string
  name: string
  creators: User[]
}

function owners(users: User[]): Owner[] {
  const individuals = users
    .filter((u) => u.role === 'customer' && u.accountType === 'individual' && u.status === 'active')
    .map((u): Owner => ({ type: 'individual', id: u.id, name: u.name, creators: [u] }))
  const companies = seedCompanies.map((c): Owner => ({
    type: 'company',
    id: c.id,
    name: c.name,
    creators: users.filter((u) => u.companyId === c.id),
  }))
  return [...individuals, ...companies]
}

/**
 * Builds ~40 bookings spread from 60 days ago to 70 days ahead, never exceeding a location's daily
 * capacity, with statuses that match their dates (past bookings are Completed, current ones Live).
 */
export function seedBookings(
  today: string,
  users: User[],
  locations: Location[],
  now: Date,
): Booking[] {
  const random = createRandom(20261206)
  const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!
  const bookable = locations.filter((l) => l.status === 'active')
  const allOwners = owners(users)
  const lengths = [1, 3, 7, 7, 14, 30, 30, 30, 90]
  const packages = ['single', 'single', 'single', 'quarter', 'quarter', 'half', 'full'] as const
  const bookings: Booking[] = []
  const usage = new Map<string, number>()
  // Blocked days (maintenance) take capacity first, so bookings are never placed on top of them.
  for (const period of seedBlockedPeriods(today, addDays)) {
    for (const d of eachDay(period.startDate, period.endDate)) {
      usage.set(
        `${period.locationId}:${d}`,
        (usage.get(`${period.locationId}:${d}`) ?? 0) + period.slots,
      )
    }
  }

  for (let i = 0; bookings.length < 42 && i < 400; i++) {
    const location = pick(bookable)
    const code = pick(packages)
    const pkg = SLOT_PACKAGES.find((p) => p.code === code)!
    const length = pick(lengths)
    const startDate = addDays(today, Math.floor(random() * 130) - 60)
    const endDate = addDays(startDate, length - 1)

    // Decide the status from the dates first, so capacity is only counted for slots that hold space.
    let status: BookingStatus
    const roll = random()
    if (endDate < today) status = roll < 0.75 ? 'completed' : roll < 0.9 ? 'cancelled' : 'expired'
    else if (startDate <= today) status = roll < 0.92 ? 'live' : 'cancelled'
    else if (roll < 0.12) status = 'pending_payment'
    else if (roll < 0.28) status = 'awaiting_review'
    else if (roll < 0.36) status = 'approved'
    else if (roll < 0.8) status = 'scheduled'
    else if (roll < 0.9) status = 'rejected'
    else status = 'cancelled'

    if (CONSUMING.includes(status) || status === 'completed') {
      const days = eachDay(startDate, endDate)
      const fits = days.every(
        (d) => (usage.get(`${location.id}:${d}`) ?? 0) + pkg.slots <= location.slotCapacity,
      )
      if (!fits) continue
      days.forEach((d) =>
        usage.set(`${location.id}:${d}`, (usage.get(`${location.id}:${d}`) ?? 0) + pkg.slots),
      )
    }

    const owner = pick(allOwners)
    const creator = pick(owner.creators)
    const { total } = quoteTotal(startDate, endDate, pkg.slots, DEFAULT_DURATION_PRICES)
    const createdAt = new Date(
      Date.parse(`${addDays(startDate, -Math.floor(random() * 20) - 2)}T10:00:00+01:00`),
    )
    if (createdAt > now) createdAt.setTime(now.getTime() - 3_600_000 * (i + 1))

    const history: BookingStatusEvent[] = pathTo(status).map((s, step) => ({
      status: s,
      at: new Date(
        Math.min(createdAt.getTime() + step * 3_600_000 * 5, now.getTime()),
      ).toISOString(),
      by: s === 'cancelled' ? creator.id : 'system',
      note: null,
    }))

    const rejection = status === 'rejected' ? pick(REJECTION_REASONS) : null
    const paid = !['pending_payment', 'expired'].includes(status)
    const reference = `BHM-${Math.floor(random() * 36 ** 6)
      .toString(36)
      .toUpperCase()
      .padStart(6, '0')}`

    bookings.push({
      id: `bkg_${String(bookings.length + 1).padStart(3, '0')}`,
      reference,
      locationId: location.id,
      locationName: location.name,
      packageCode: pkg.code,
      slots: pkg.slots,
      startDate,
      endDate,
      status,
      paymentStatus: status === 'cancelled' ? 'refunded' : paid ? 'paid' : 'unpaid',
      total,
      ownerType: owner.type,
      ownerId: owner.id,
      ownerName: owner.name,
      createdBy: creator.id,
      createdByName: creator.name,
      holdExpiresAt:
        status === 'pending_payment' ? new Date(now.getTime() + 12 * 60_000).toISOString() : null,
      currentAdId: status === 'pending_payment' || status === 'expired' ? null : `ad_${i}`,
      rejectionReason: rejection?.[0] ?? null,
      rejectionNote: rejection?.[1] ?? null,
      cancellationReason: status === 'cancelled' ? 'Campaign dates moved' : null,
      history,
      createdAt: createdAt.toISOString(),
      updatedAt: history[history.length - 1]!.at,
    })
  }

  return bookings
}

/** Statuses whose slots count against capacity. Pending payment counts while its hold is active. */
export function consumesCapacity(booking: Booking, now: Date): 'booked' | 'held' | null {
  if (booking.status === 'pending_payment') {
    return booking.holdExpiresAt && Date.parse(booking.holdExpiresAt) > now.getTime()
      ? 'held'
      : null
  }
  return CONSUMING.includes(booking.status) ? 'booked' : null
}
