import { daysInclusive } from '@/lib/dates'
import type { DurationPrice, DurationTier, IsoDate, Kobo, SlotPackage } from '@/types/domain'

/**
 * Pricing rules from PRD section 6.2.
 *
 * The SERVER owns pricing. The frontend only shows quotes the API returns. This module exists so the
 * mock backend can produce realistic quotes, and so the backend developer has a reference
 * implementation. Do not import it into screens to calculate totals.
 */

/** One loop is 120 seconds: 8 slots of 15 seconds, repeating 720 times a day (proposed, TBC). */
export const LOOP = {
  seconds: 120,
  slotSeconds: 15,
  slotsPerLoop: 8,
  loopsPerDay: 720,
} as const

/** Design assistance fee: ₦25,000 per design, stored in kobo. */
export const DESIGN_ASSISTANCE_FEE = 2_500_000

export const SLOT_PACKAGES: SlotPackage[] = [
  { code: 'full', name: 'Full takeover', slots: 8, share: 1, playsPerDay: 5760 },
  { code: 'half', name: 'Half', slots: 4, share: 0.5, playsPerDay: 2880 },
  { code: 'quarter', name: 'Quarter', slots: 2, share: 0.25, playsPerDay: 1440 },
  { code: 'single', name: 'Single slot', slots: 1, share: 0.125, playsPerDay: 720 },
]

/** Proposed per-slot prices (PRD 6.2). Admins set these per location. */
export const DEFAULT_DURATION_PRICES: DurationPrice[] = [
  { tier: 'day', days: 1, pricePerSlot: 8_000_000 },
  { tier: 'week', days: 7, pricePerSlot: 52_000_000 },
  { tier: 'month', days: 30, pricePerSlot: 187_500_000 },
  { tier: 'quarter', days: 90, pricePerSlot: 525_000_000 },
]

/**
 * ASSUMPTION (open question in the checklist): the PRD only prices 1 day, 1 week, 1 month and
 * 3 months. For any other length we use the daily rate of the longest tier the booking reaches.
 * A 10-day booking uses the weekly rate: ₦520,000 / 7 per slot per day.
 * Replace once Buhmol confirms how custom ranges are priced.
 */
export function rateForLength(
  days: number,
  durations: DurationPrice[],
): { tier: DurationTier; dailyRate: Kobo } {
  const sorted = [...durations].sort((a, b) => b.days - a.days)
  const tier = sorted.find((d) => days >= d.days) ?? sorted[sorted.length - 1]!
  return { tier: tier.tier, dailyRate: tier.pricePerSlot / tier.days }
}

export function quoteTotal(
  start: IsoDate,
  end: IsoDate,
  slots: number,
  durations: DurationPrice[],
): { days: number; tier: DurationTier; dailyRatePerSlot: Kobo; total: Kobo } {
  const days = daysInclusive(start, end)
  const { tier, dailyRate } = rateForLength(days, durations)
  // Round to the nearest naira so totals never show kobo.
  const total = Math.round((dailyRate * days * slots) / 100) * 100
  return { days, tier, dailyRatePerSlot: Math.round(dailyRate), total }
}
