import { describe, expect, it } from 'vitest'

import type { Booking } from '@/types/domain'

import { attentionItems, overviewStats, statusCounts, upcomingSchedule } from '../overview'

const today = '2026-12-06'
const now = new Date('2026-12-06T10:00:00+01:00')

function booking(partial: Partial<Booking>): Booking {
  return {
    id: 'bkg',
    reference: 'BHM-000000',
    locationId: 'loc_lekki',
    locationName: 'Admiralty Way, Lekki',
    packageCode: 'quarter',
    slots: 2,
    startDate: '2026-12-10',
    endDate: '2026-12-16',
    status: 'scheduled',
    paymentStatus: 'paid',
    total: 100_000_00,
    ownerType: 'individual',
    ownerId: 'usr_a',
    ownerName: 'A',
    createdBy: 'usr_a',
    createdByName: 'A',
    holdExpiresAt: null,
    currentAdId: 'ad_1',
    rejectionReason: null,
    rejectionNote: null,
    cancellationReason: null,
    history: [],
    createdAt: '2026-11-20T09:00:00Z',
    updatedAt: '2026-11-20T09:00:00Z',
    ...partial,
  } as Booking
}

describe('overview', () => {
  it('counts live screens by location and finds the next start', () => {
    const stats = overviewStats(
      [
        booking({ id: '1', status: 'live', locationId: 'a' }),
        booking({ id: '2', status: 'live', locationId: 'a' }),
        booking({ id: '3', status: 'scheduled', startDate: '2026-12-20' }),
        booking({ id: '4', status: 'approved', startDate: '2026-12-09' }),
        booking({ id: '5', status: 'pending_payment', paymentStatus: 'unpaid' }),
      ],
      today,
    )
    expect(stats.live).toEqual({ count: 2, locations: 1 })
    expect(stats.upcoming).toEqual({ count: 2, nextStart: '2026-12-09' })
    expect(stats.paidThisYear).toBe(4 * 100_000_00)
  })

  it('lists status counts in lifecycle order without empty statuses', () => {
    const rows = statusCounts([
      booking({ status: 'completed' }),
      booking({ status: 'pending_payment' }),
      booking({ status: 'completed' }),
    ])
    expect(rows).toEqual([
      { status: 'pending_payment', count: 1 },
      { status: 'completed', count: 2 },
    ])
  })

  it('puts holds about to lapse first and ignores lapsed ones', () => {
    const items = attentionItems(
      [
        booking({ id: 'r', status: 'rejected' }),
        booking({ id: 'late', status: 'pending_payment', holdExpiresAt: '2026-12-06T09:20:00Z' }),
        booking({ id: 'soon', status: 'pending_payment', holdExpiresAt: '2026-12-06T09:05:00Z' }),
        booking({ id: 'gone', status: 'pending_payment', holdExpiresAt: '2026-12-06T08:00:00Z' }),
      ],
      now,
    )
    expect(items.map((i) => i.booking.id)).toEqual(['soon', 'late', 'r'])
  })

  it('marks the days each booking is on screen in the window', () => {
    const schedule = upcomingSchedule(
      [
        booking({ startDate: '2026-12-04', endDate: '2026-12-07', status: 'live' }),
        booking({ startDate: '2027-01-10', endDate: '2027-01-16' }),
      ],
      today,
      5,
    )
    expect(schedule.days).toHaveLength(5)
    expect(schedule.rows).toHaveLength(1)
    expect(schedule.rows[0]!.days).toEqual([true, true, false, false, false])
  })
})

describe('status groups', () => {
  it('rounds shares so they add up to 100', async () => {
    const { bucketShares } = await import('../overview')
    const shares = bucketShares([
      booking({ status: 'live' }),
      booking({ status: 'scheduled' }),
      booking({ status: 'completed' }),
    ])
    expect(shares.reduce((sum, s) => sum + s.percent, 0)).toBe(100)
    expect(shares.find((s) => s.key === 'attention')).toMatchObject({ count: 0, percent: 0 })
  })
})
