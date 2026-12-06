import { beforeEach, describe, expect, it } from 'vitest'

import { addDays, todayInLagos } from '@/lib/dates'
import { isApiError } from '@/lib/errors'
import { devSignInAs, mockServices as api, resetDb, setMockControls } from '@/services/mock'
import { getDb } from '@/services/mock/db'
import type { Booking } from '@/types/domain'

async function errorCode(promise: Promise<unknown>) {
  try {
    await promise
  } catch (error) {
    return isApiError(error) ? error.code : 'NOT_API_ERROR'
  }
  return 'NO_ERROR'
}

/** A booking owned by a company, far enough ahead to be cancellable by customers. */
function futureCompanyBooking(overrides: Partial<Booking> = {}) {
  const booking = getDb().bookings.find(
    (b) => b.ownerType === 'company' && b.ownerId === 'cmp_kola',
  )!
  const start = addDays(todayInLagos(), 30)
  Object.assign(booking, {
    status: 'scheduled',
    paymentStatus: 'paid',
    startDate: start,
    endDate: addDays(start, 6),
    ...overrides,
  })
  return booking
}

beforeEach(() => {
  localStorage.clear()
  resetDb()
  setMockControls({ latencyMs: 0, errorRate: 0, failNext: null })
})

describe('sessions and visibility', () => {
  it('rejects bookings requests without a session', async () => {
    await api.auth.signOut()
    expect(await errorCode(api.bookings.list())).toBe('UNAUTHENTICATED')
  })

  it('refuses suspended accounts at sign-in', async () => {
    expect(
      await errorCode(api.auth.signIn({ email: 'dayo@example.com', password: 'Password123!' })),
    ).toBe('ACCOUNT_SUSPENDED')
  })

  it('shows customers only their own or their company bookings', async () => {
    devSignInAs('usr_ibrahim')
    const page = await api.bookings.list({ pageSize: 100 })
    expect(page.items.length).toBeGreaterThan(0)
    expect(page.items.every((b) => b.ownerId === 'cmp_kola')).toBe(true)
  })

  it('shows admins every booking', async () => {
    devSignInAs('usr_funke')
    const page = await api.bookings.list({ pageSize: 100 })
    expect(page.meta.totalItems).toBe(getDb().bookings.length)
  })

  it('fails the next request when the dev panel arms an error', async () => {
    devSignInAs('usr_funke')
    setMockControls({ failNext: 'SERVER_ERROR' })
    expect(await errorCode(api.bookings.list())).toBe('SERVER_ERROR')
    expect(await errorCode(api.bookings.list())).toBe('NO_ERROR')
  })
})

describe('availability', () => {
  it('never books a location past capacity', async () => {
    for (const location of getDb().locations.filter((l) => l.status === 'active')) {
      const days = await api.availability.getRange(
        location.id,
        todayInLagos(),
        addDays(todayInLagos(), 90),
      )
      for (const day of days) {
        expect(day.booked + day.held + day.blocked).toBeLessThanOrEqual(day.capacity)
        expect(day.free).toBe(Math.max(day.capacity - day.booked - day.held - day.blocked, 0))
      }
    }
  })

  it('counts blocked maintenance days', async () => {
    const period = getDb().blockedPeriods[0]!
    const [day] = await api.availability.getRange(
      period.locationId,
      period.startDate,
      period.startDate,
    )
    expect(day!.blocked).toBe(period.slots)
  })

  it('limits a request to 120 days', async () => {
    expect(
      await errorCode(
        api.availability.getRange('loc_lekki', todayInLagos(), addDays(todayInLagos(), 200)),
      ),
    ).toBe('VALIDATION_ERROR')
  })
})

describe('cancelling a booking', () => {
  it('lets a company owner cancel and refunds a paid booking in full', async () => {
    const booking = futureCompanyBooking()
    devSignInAs('usr_tunde')
    const cancelled = await api.bookings.cancel(booking.id, 'Campaign moved')
    expect(cancelled.status).toBe('cancelled')
    expect(cancelled.paymentStatus).toBe('refunded')
    expect(cancelled.history.at(-1)?.status).toBe('cancelled')
  })

  it('stops company members from cancelling', async () => {
    const booking = futureCompanyBooking()
    devSignInAs('usr_ibrahim')
    expect(await errorCode(api.bookings.cancel(booking.id, ''))).toBe('FORBIDDEN')
  })

  it('stops customers cancelling inside the cutoff', async () => {
    const booking = futureCompanyBooking({
      startDate: addDays(todayInLagos(), 3),
      endDate: addDays(todayInLagos(), 9),
    })
    devSignInAs('usr_tunde')
    expect(await errorCode(api.bookings.cancel(booking.id, ''))).toBe('CONFLICT')
  })

  it('only lets staff cancel a live booking, with a reason', async () => {
    const booking = futureCompanyBooking({
      status: 'live',
      startDate: todayInLagos(),
      endDate: addDays(todayInLagos(), 6),
    })
    devSignInAs('usr_tunde')
    expect(await errorCode(api.bookings.cancel(booking.id, ''))).toBe('CONFLICT')
    devSignInAs('usr_funke')
    expect(await errorCode(api.bookings.cancel(booking.id, ''))).toBe('VALIDATION_ERROR')
    expect((await api.bookings.cancel(booking.id, 'Ad breaks policy after review')).status).toBe(
      'cancelled',
    )
  })

  it('refuses bookings that are already finished', async () => {
    const booking = futureCompanyBooking({ status: 'completed' })
    devSignInAs('usr_tunde')
    expect(await errorCode(api.bookings.cancel(booking.id, ''))).toBe('CONFLICT')
  })
})

describe('cancellation terms', () => {
  it('previews the refund before cancelling', async () => {
    const booking = futureCompanyBooking()
    devSignInAs('usr_tunde')
    const terms = await api.bookings.getCancellationTerms(booking.id)
    expect(terms).toMatchObject({ allowed: true, blockedReason: null, refund: booking.total })
    expect(terms.lastDay).toBe(addDays(booking.startDate, -7))
  })

  it('applies the partial refund rule', async () => {
    const booking = futureCompanyBooking()
    getDb().settings.refundRule = 'partial'
    getDb().settings.partialRefundShare = 0.5
    devSignInAs('usr_tunde')
    expect((await api.bookings.getCancellationTerms(booking.id)).refund).toBe(
      Math.round(booking.total / 2),
    )
  })

  it('explains why a live booking cannot be cancelled', async () => {
    const booking = futureCompanyBooking({ status: 'live', startDate: todayInLagos() })
    devSignInAs('usr_tunde')
    const terms = await api.bookings.getCancellationTerms(booking.id)
    expect(terms.allowed).toBe(false)
    expect(terms.blockedReason).toMatch(/Live bookings/)
  })
})

describe('ads and receipts', () => {
  it('lists every version of a booking ad, newest first', async () => {
    const booking = getDb().bookings.find((b) =>
      getDb().ads.some((ad) => ad.bookingId === b.id && ad.version === 2),
    )!
    devSignInAs(booking.createdBy)
    const ads = await api.bookings.listAds(booking.id)
    expect(ads.map((ad) => ad.version)).toEqual([2, 1])
    expect(ads[1]!.id).toBe(booking.currentAdId)
  })

  it('has no receipt before payment', async () => {
    const booking = getDb().bookings.find((b) => b.paymentStatus === 'unpaid')!
    devSignInAs(booking.createdBy)
    expect(await errorCode(api.bookings.getReceipt(booking.id))).toBe('CONFLICT')
  })

  it('names the receipt after the booking reference', async () => {
    const booking = futureCompanyBooking()
    devSignInAs('usr_tunde')
    expect((await api.bookings.getReceipt(booking.id)).fileName).toBe(
      `buhmol-receipt-${booking.reference}.pdf`,
    )
  })
})
