import { addDays, daysInclusive } from './dates'

export function validCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}
export function calendarMonth(value: string): number {
  return Number(value.slice(0, 4)) * 12 + Number(value.slice(5, 7)) - 1
}
export function monthStart(index: number): string {
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}-01`
}
export function calendarCells(index: number): string[] {
  const first = monthStart(index)
  const offset = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7
  const start = addDays(first, -offset)
  return Array.from({ length: 42 }, (_, day) => addDays(start, day))
}
export function shiftCalendarMonth(value: string, amount: number): string {
  const target = calendarMonth(value) + amount
  const last = new Date(Date.UTC(Math.floor(target / 12), (target % 12) + 1, 0)).getUTCDate()
  return `${monthStart(target).slice(0, 7)}-${String(Math.min(Number(value.slice(8, 10)), last)).padStart(2, '0')}`
}
export function validBookingRange(
  start: string,
  end: string,
  min: string,
  maxStart: string,
  maxDays: number,
): boolean {
  return (
    validCalendarDate(start) &&
    validCalendarDate(end) &&
    start >= min &&
    start <= maxStart &&
    end >= start &&
    daysInclusive(start, end) <= maxDays
  )
}
