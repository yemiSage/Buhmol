import type { IsoDate, IsoDateTime } from '@/types/domain'

/**
 * Booking dates are whole calendar days in Lagos (UTC+1, no daylight saving). Calendar maths runs on
 * `YYYY-MM-DD` strings through UTC so the device's own time zone never shifts a day.
 */
export const LAGOS_TIME_ZONE = 'Africa/Lagos'
const DAY_MS = 86_400_000

function parseIsoDate(date: IsoDate): number {
  const [year, month, day] = date.split('-').map(Number)
  return Date.UTC(year!, month! - 1, day!)
}

function toIsoDate(utcMs: number): IsoDate {
  return new Date(utcMs).toISOString().slice(0, 10)
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return toIsoDate(parseIsoDate(date) + days * DAY_MS)
}

/** Days from start to end, counting both. 2026-12-01 to 2026-12-01 is 1 day. */
export function daysInclusive(start: IsoDate, end: IsoDate): number {
  return Math.round((parseIsoDate(end) - parseIsoDate(start)) / DAY_MS) + 1
}

export function eachDay(start: IsoDate, end: IsoDate): IsoDate[] {
  const total = daysInclusive(start, end)
  return Array.from({ length: Math.max(total, 0) }, (_, i) => addDays(start, i))
}

export function rangesOverlap(aStart: IsoDate, aEnd: IsoDate, bStart: IsoDate, bEnd: IsoDate) {
  return aStart <= bEnd && bStart <= aEnd
}

/** Today's date in Lagos. */
export function todayInLagos(now: Date = new Date()): IsoDate {
  return new Intl.DateTimeFormat('en-CA', { timeZone: LAGOS_TIME_ZONE }).format(now)
}

const dateFormatter = new Intl.DateTimeFormat('en-NG', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const dateTimeFormatter = new Intl.DateTimeFormat('en-NG', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: LAGOS_TIME_ZONE,
})

/** 24 Dec 2026 */
export const formatDate = (date: IsoDate): string => dateFormatter.format(parseIsoDate(date))

/** 24 Dec 2026, 3:45 pm (Lagos time) */
export const formatDateTime = (value: IsoDateTime): string =>
  dateTimeFormatter.format(new Date(value))

/** 1 Dec 2026 – 31 Dec 2026 */
export const formatDateRange = (start: IsoDate, end: IsoDate): string =>
  dateFormatter.formatRange(parseIsoDate(start), parseIsoDate(end))
