import type { Kobo } from '@/types/domain'

const KOBO_PER_NAIRA = 100

export const naira = (amount: number): Kobo => Math.round(amount * KOBO_PER_NAIRA)
export const toNaira = (kobo: Kobo): number => kobo / KOBO_PER_NAIRA

const fullFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
})

const compactFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  notation: 'compact',
  maximumFractionDigits: 1,
})

/** ₦1,875,000. Pass `compact` for tight spaces: ₦1.9M. */
export function formatNaira(kobo: Kobo, options: { compact?: boolean } = {}): string {
  const formatter = options.compact ? compactFormatter : fullFormatter
  return formatter.format(toNaira(kobo))
}

const numberFormatter = new Intl.NumberFormat('en-NG')

export const formatNumber = (value: number): string => numberFormatter.format(value)
