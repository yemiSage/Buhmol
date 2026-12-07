import { describe, expect, it } from 'vitest'
import {
  calendarCells,
  calendarMonth,
  shiftCalendarMonth,
  validBookingRange,
  validCalendarDate,
} from '../date-range'

describe('booking calendar dates', () => {
  it('shows real Monday-first six-week grids across year boundaries', () => {
    const december = calendarCells(calendarMonth('2026-12-01'))
    expect(december).toHaveLength(42)
    expect(december[0]).toBe('2026-11-30')
    expect(december[41]).toBe('2027-01-10')
    expect(new Set(december).size).toBe(42)
  })
  it('handles leap years and month navigation without rolling the selected day into the wrong month', () => {
    expect(validCalendarDate('2028-02-29')).toBe(true)
    expect(validCalendarDate('2027-02-29')).toBe(false)
    expect(validCalendarDate('2027-13-01')).toBe(false)
    expect(shiftCalendarMonth('2027-01-31', 1)).toBe('2027-02-28')
    expect(shiftCalendarMonth('2028-01-31', 1)).toBe('2028-02-29')
    expect(shiftCalendarMonth('2027-01-31', -1)).toBe('2026-12-31')
  })
  it('enforces future booking bounds, date ordering and the inclusive 120-day limit', () => {
    const valid = (start: string, end: string) =>
      validBookingRange(start, end, '2026-12-07', '2027-12-07', 120)
    expect(valid('2026-12-07', '2027-04-05')).toBe(true)
    expect(valid('2026-12-07', '2027-04-06')).toBe(false)
    expect(valid('2026-12-06', '2026-12-08')).toBe(false)
    expect(valid('2027-12-08', '2027-12-08')).toBe(false)
    expect(valid('2026-12-09', '2026-12-08')).toBe(false)
    expect(valid('2026-12-07', '2026-12-07')).toBe(true)
  })
})
