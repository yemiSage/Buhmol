import { describe, expect, it } from 'vitest'

import { DEFAULT_DURATION_PRICES, quoteTotal, rateForLength } from '@/lib/pricing'

const naira = (amount: number) => amount * 100

describe('rateForLength', () => {
  it('uses the exact tier for the PRD durations', () => {
    expect(rateForLength(1, DEFAULT_DURATION_PRICES).tier).toBe('day')
    expect(rateForLength(7, DEFAULT_DURATION_PRICES).tier).toBe('week')
    expect(rateForLength(30, DEFAULT_DURATION_PRICES).tier).toBe('month')
    expect(rateForLength(90, DEFAULT_DURATION_PRICES).tier).toBe('quarter')
  })

  it('uses the longest tier a custom range reaches (documented assumption)', () => {
    expect(rateForLength(3, DEFAULT_DURATION_PRICES).tier).toBe('day')
    expect(rateForLength(10, DEFAULT_DURATION_PRICES).tier).toBe('week')
    expect(rateForLength(45, DEFAULT_DURATION_PRICES).tier).toBe('month')
    expect(rateForLength(200, DEFAULT_DURATION_PRICES).tier).toBe('quarter')
  })
})

describe('quoteTotal', () => {
  it('matches the PRD prices for one slot', () => {
    expect(quoteTotal('2026-03-01', '2026-03-01', 1, DEFAULT_DURATION_PRICES).total).toBe(
      naira(80_000),
    )
    expect(quoteTotal('2026-03-01', '2026-03-07', 1, DEFAULT_DURATION_PRICES).total).toBe(
      naira(520_000),
    )
    expect(quoteTotal('2026-03-01', '2026-03-30', 1, DEFAULT_DURATION_PRICES).total).toBe(
      naira(1_875_000),
    )
  })

  it('multiplies by slots and counts days inclusively', () => {
    const quote = quoteTotal('2026-03-01', '2026-03-07', 4, DEFAULT_DURATION_PRICES)
    expect(quote.days).toBe(7)
    expect(quote.total).toBe(naira(2_080_000))
  })

  it('rounds custom ranges to whole naira', () => {
    const quote = quoteTotal('2026-03-01', '2026-03-10', 1, DEFAULT_DURATION_PRICES)
    expect(quote.total % 100).toBe(0)
    expect(quote.total).toBe(naira(742_857))
  })
})
