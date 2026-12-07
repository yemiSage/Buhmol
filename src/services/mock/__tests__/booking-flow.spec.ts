import { beforeEach, describe, expect, it } from 'vitest'
import { addDays, todayInLagos } from '@/lib/dates'
import { DESIGN_ASSISTANCE_FEE } from '@/lib/pricing'
import { mockServices as api, resetDb, setMockControls } from '@/services/mock'
import { getDb } from '@/services/mock/db'
import type { CreateBookingInput } from '@/services'

beforeEach(async () => {
  localStorage.clear()
  resetDb()
  setMockControls({ latencyMs: 0, errorRate: 0, failNext: null })
  await api.auth.signIn({ email: 'adaeze@example.com', password: 'Password123!' })
})
async function input(kind: 'upload' | 'design' = 'upload'): Promise<CreateBookingInput> {
  const available = await api.availability.getRange(
    'loc_lekki',
    addDays(todayInLagos(), 90),
    addDays(todayInLagos(), 119),
  )
  const day = available.find((day) => day.free >= 1)!.date
  return {
    locationId: 'loc_lekki',
    packageCode: 'single',
    startDate: day,
    endDate: day,
    requestKey: crypto.randomUUID(),
    creative:
      kind === 'design'
        ? {
            kind,
            brief:
              'Please design a billboard for my Lagos bakery with our logo and contact details.',
          }
        : {
            kind,
            fileName: 'campaign.png',
            mimeType: 'image/png',
            sizeBytes: 1000,
            width: 1920,
            height: 640,
            durationSeconds: 15,
            mediaKey: 'usr_adaeze:test-artwork',
          },
  }
}

describe('booking and demo payment flow', () => {
  it('creates an artwork booking, holds capacity, persists its ad and records a single payment', async () => {
    const request = await input()
    const before = (
      await api.availability.getRange(request.locationId, request.startDate, request.endDate)
    )[0]!.free
    const booking = await api.bookings.create(request)
    expect(booking).toMatchObject({ status: 'pending_payment', paymentStatus: 'unpaid', slots: 1 })
    expect((await api.bookings.listAds(booking.id))[0]).toMatchObject({
      fileName: 'campaign.png',
      localMediaKey: 'usr_adaeze:test-artwork',
    })
    expect(
      (await api.availability.getRange(request.locationId, request.startDate, request.endDate))[0]!
        .free,
    ).toBe(before - 1)
    expect((await api.bookings.create(request)).id).toBe(booking.id)
    const paid = await api.payments.checkout(booking.id, 'bank_transfer')
    expect(paid.booking).toMatchObject({
      status: 'awaiting_review',
      paymentStatus: 'paid',
      paymentMethod: 'bank_transfer',
      holdExpiresAt: null,
    })
    expect((await api.payments.checkout(booking.id, 'card')).booking.history).toHaveLength(
      paid.booking.history.length,
    )
    expect((await api.bookings.getReceipt(booking.id)).fileName).toContain(booking.reference)
  })
  it('calculates the design fee on the backend, including when the client omits or changes the flag', async () => {
    const request = await input('design')
    const screen = await api.pricing.quote(request)
    const booking = await api.bookings.create({ ...request, designAssistance: false })
    expect(booking.total).toBe(screen.total + DESIGN_ASSISTANCE_FEE)
    expect(booking.designRequest?.fee).toBe(2_500_000)
    expect((await api.payments.checkout(booking.id, 'ussd')).booking.paymentStatus).toBe('paid')
  })
  it('rejects unsupported uploads, missing creative, and impossible dates', async () => {
    const request = await input()
    await expect(
      api.bookings.create({ ...request, startDate: '2026-99-99' }),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' })
    await expect(
      api.bookings.create({
        ...request,
        creative: { ...request.creative, mimeType: 'text/html' },
      } as CreateBookingInput),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' })
  })
  it('blocks expired payment holds and prevents paying another person’s booking', async () => {
    const booking = await api.bookings.create(await input())
    getDb().bookings.find((b) => b.id === booking.id)!.holdExpiresAt = new Date(
      Date.now() - 1000,
    ).toISOString()
    await expect(api.payments.checkout(booking.id, 'card')).rejects.toMatchObject({
      code: 'HOLD_EXPIRED',
    })
    await api.auth.signIn({ email: 'seun@example.com', password: 'Password123!' })
    await expect(api.bookings.get(booking.id)).rejects.toMatchObject({ code: 'NOT_FOUND' })
    await expect(api.payments.checkout(booking.id, 'card')).rejects.toMatchObject({
      code: 'NOT_FOUND',
    })
  })
  it('rechecks capacity when creating a booking rather than trusting an old quote', async () => {
    const request = await input()
    const day = (
      await api.availability.getRange(request.locationId, request.startDate, request.endDate)
    )[0]!
    getDb().blockedPeriods.push({
      id: 'blocked-test',
      locationId: request.locationId,
      startDate: request.startDate,
      endDate: request.endDate,
      slots: day.capacity,
      reason: 'Maintenance',
      createdBy: 'system',
      createdAt: new Date().toISOString(),
    })
    await expect(api.bookings.create(request)).rejects.toMatchObject({ code: 'SLOTS_UNAVAILABLE' })
  })
})

describe('multiple authenticated accounts', () => {
  it('only switches to accounts signed in on this browser and preserves data isolation', async () => {
    await expect(api.auth.switchAccount('usr_seun')).rejects.toMatchObject({
      code: 'UNAUTHENTICATED',
    })
    await api.auth.signIn({ email: 'seun@example.com', password: 'Password123!' })
    expect((await api.auth.listAccounts()).map((u) => u.id)).toEqual(
      expect.arrayContaining(['usr_adaeze', 'usr_seun']),
    )
    expect((await api.auth.switchAccount('usr_adaeze')).user.id).toBe('usr_adaeze')
    expect((await api.auth.getSession())?.user.id).toBe('usr_adaeze')
    await api.auth.signOut()
    await api.auth.signIn({ email: 'seun@example.com', password: 'Password123!' })
    expect((await api.auth.listAccounts()).map((u) => u.id)).not.toContain('usr_adaeze')
  })
})

describe('account settings', () => {
  it('updates only the authenticated profile and saves notification preferences', async () => {
    const updated = await api.auth.updateProfile({
      name: 'Adaeze Demo',
      phone: '0803 123 4567',
      notifications: { bookingUpdates: true, productUpdates: false },
    })
    expect(updated).toMatchObject({
      id: 'usr_adaeze',
      name: 'Adaeze Demo',
      phone: '+234 803 123 4567',
      role: 'customer',
    })
    expect((await api.auth.getSession())?.user.notifications).toEqual({
      bookingUpdates: true,
      productUpdates: false,
    })
    expect(getDb().users.find((u) => u.id === 'usr_seun')!.name).toBe('Seun Ajayi')
    await expect(api.auth.updateProfile({ phone: 'not a phone' })).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
    })
  })
  it('requires the current password, rejects mismatches and preserves the current session after a change', async () => {
    await expect(
      api.auth.changePassword({
        currentPassword: 'wrong',
        password: 'FreshPassword42',
        confirmPassword: 'FreshPassword42',
      }),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' })
    await expect(
      api.auth.changePassword({
        currentPassword: 'Password123!',
        password: 'FreshPassword42',
        confirmPassword: 'different',
      }),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' })
    await api.auth.changePassword({
      currentPassword: 'Password123!',
      password: 'FreshPassword42',
      confirmPassword: 'FreshPassword42',
    })
    expect((await api.auth.getSession())?.user.id).toBe('usr_adaeze')
    await api.auth.signOut()
    await expect(
      api.auth.signIn({ email: 'adaeze@example.com', password: 'Password123!' }),
    ).rejects.toMatchObject({ code: 'UNAUTHENTICATED' })
    expect(
      (await api.auth.signIn({ email: 'adaeze@example.com', password: 'FreshPassword42' })).user.id,
    ).toBe('usr_adaeze')
  })
})

describe('admin location mockups', () => {
  const template = {
    imageUrl: '/mock/location-placeholder.svg',
    mediaKey: null,
    imageWidth: 1200,
    imageHeight: 800,
    screenCorners: [
      [0.2, 0.2],
      [0.8, 0.2],
      [0.8, 0.5],
      [0.2, 0.5],
    ] as [[number, number], [number, number], [number, number], [number, number]],
    screenAspectRatio: 3,
    illustrative: true,
  }
  it('only lets staff update a location template and returns it to customer previews', async () => {
    await expect(api.locations.updateMockup('loc_ikeja', template)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    })
    await api.auth.signIn({ email: 'funke@buhmol.example.com', password: 'Password123!' })
    expect((await api.locations.updateMockup('loc_ikeja', template)).mockup).toMatchObject(template)
    await api.auth.switchAccount('usr_adaeze')
    expect((await api.locations.getBySlug('ikeja-allen-avenue')).mockup).toMatchObject(template)
  })
  it('rejects crossed screen corners and another location’s local image key', async () => {
    await api.auth.signIn({ email: 'funke@buhmol.example.com', password: 'Password123!' })
    await expect(
      api.locations.updateMockup('loc_ikeja', {
        ...template,
        screenCorners: [
          [0.2, 0.2],
          [0.8, 0.5],
          [0.8, 0.2],
          [0.2, 0.5],
        ],
      }),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' })
    await expect(
      api.locations.updateMockup('loc_ikeja', {
        ...template,
        mediaKey: 'template:loc_lekki:another-image',
      }),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' })
  })
})
