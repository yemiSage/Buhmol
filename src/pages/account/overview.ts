import { BOOKING_STATUS_ORDER } from '@/lib/booking-status'
import { addDays, eachDay, rangesOverlap } from '@/lib/dates'
import type { Booking, BookingStatus, IsoDate } from '@/types/domain'

/**
 * What the customer overview shows, worked out from the bookings list. Pure functions, so the
 * numbers can be tested without rendering the page.
 */

/** Booked and paid for, not finished: the bookings a customer is waiting on. */
const UPCOMING: BookingStatus[] = ['awaiting_review', 'approved', 'scheduled']
/** Bookings that hold a screen on a day. */
const ON_SCREEN: BookingStatus[] = ['awaiting_review', 'approved', 'scheduled', 'live']

export interface OverviewStats {
  live: { count: number; locations: number }
  upcoming: { count: number; nextStart: IsoDate | null }
  inReview: number
  paidThisYear: number
}

export function overviewStats(bookings: Booking[], today: IsoDate): OverviewStats {
  const live = bookings.filter((b) => b.status === 'live')
  const upcoming = bookings
    .filter((b) => UPCOMING.includes(b.status) && b.startDate > today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
  const year = today.slice(0, 4)
  return {
    live: { count: live.length, locations: new Set(live.map((b) => b.locationId)).size },
    upcoming: { count: upcoming.length, nextStart: upcoming[0]?.startDate ?? null },
    inReview: bookings.filter((b) => b.status === 'awaiting_review').length,
    paidThisYear: bookings
      .filter((b) => b.paymentStatus === 'paid' && b.createdAt.startsWith(year))
      .reduce((sum, b) => sum + b.total, 0),
  }
}

export interface StatusCount {
  status: BookingStatus
  count: number
}

/** Every status with at least one booking, in lifecycle order. */
export function statusCounts(bookings: Booking[]): StatusCount[] {
  return BOOKING_STATUS_ORDER.map((status) => ({
    status,
    count: bookings.filter((b) => b.status === status).length,
  })).filter((row) => row.count > 0)
}

export type AttentionKind = 'payment' | 'rejected'

export interface AttentionItem {
  kind: AttentionKind
  booking: Booking
}

/**
 * Things only the customer can move forward, most urgent first: unpaid holds that are about to
 * lapse (soonest first), then rejected ads that need a replacement.
 */
export function attentionItems(bookings: Booking[], now: Date): AttentionItem[] {
  const holds = bookings
    .filter(
      (b) =>
        b.status === 'pending_payment' &&
        b.holdExpiresAt !== null &&
        Date.parse(b.holdExpiresAt) > now.getTime(),
    )
    .sort((a, b) => (a.holdExpiresAt ?? '').localeCompare(b.holdExpiresAt ?? ''))
    .map((booking) => ({ kind: 'payment' as const, booking }))
  const rejected = bookings
    .filter((b) => b.status === 'rejected')
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .map((booking) => ({ kind: 'rejected' as const, booking }))
  return [...holds, ...rejected]
}

export interface ScheduleRow {
  booking: Booking
  /** One entry per day of the window: whether the booking is on screen that day. */
  days: boolean[]
}

export interface Schedule {
  days: IsoDate[]
  rows: ScheduleRow[]
}

/** The next `length` days from today, and which bookings are on screen on each. */
export function upcomingSchedule(bookings: Booking[], today: IsoDate, length = 14): Schedule {
  const end = addDays(today, length - 1)
  const days = eachDay(today, end)
  const rows = bookings
    .filter(
      (b) => ON_SCREEN.includes(b.status) && rangesOverlap(b.startDate, b.endDate, today, end),
    )
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .map((booking) => ({
      booking,
      days: days.map((day) => day >= booking.startDate && day <= booking.endDate),
    }))
  return { days, rows }
}

export function recentBookings(bookings: Booking[], count = 6): Booking[] {
  return [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, count)
}

export type BucketKey = 'attention' | 'progress' | 'live' | 'done'

/**
 * The 9 statuses grouped the way a customer thinks about them, for the "Bookings by status"
 * chart. Nine colours would be unreadable; four groups answer "what needs me, what's coming,
 * what's playing, what's over".
 */
export const BUCKETS: { key: BucketKey; label: string; statuses: BookingStatus[] }[] = [
  { key: 'attention', label: 'Needs you', statuses: ['pending_payment', 'rejected'] },
  { key: 'progress', label: 'In progress', statuses: ['awaiting_review', 'approved', 'scheduled'] },
  { key: 'live', label: 'Live', statuses: ['live'] },
  { key: 'done', label: 'Finished', statuses: ['completed', 'expired', 'cancelled'] },
]

export interface BucketShare {
  key: BucketKey
  label: string
  count: number
  /** Whole percentages that add up to exactly 100 (largest remainder). */
  percent: number
}

export function bucketShares(bookings: Booking[]): BucketShare[] {
  const total = bookings.length
  const rows = BUCKETS.map(({ key, label, statuses }) => {
    const count = bookings.filter((b) => statuses.includes(b.status)).length
    const exact = total ? (count / total) * 100 : 0
    return { key, label, count, percent: Math.floor(exact), remainder: exact % 1 }
  })
  let left = total ? 100 - rows.reduce((sum, row) => sum + row.percent, 0) : 0
  for (const row of [...rows].sort((a, b) => b.remainder - a.remainder)) {
    if (left <= 0) break
    row.percent += 1
    left -= 1
  }
  return rows.map(({ remainder: _remainder, ...row }) => row)
}
