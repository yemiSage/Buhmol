import { describe, expect, it } from 'vitest'

import type { Booking, BookingStatusEvent } from '@/types/domain'

import { actorName, formatFileSize } from '../format'

const booking = { createdBy: 'usr_tunde', createdByName: 'Tunde Bakare' } as Booking
const event = (by: string): BookingStatusEvent => ({ status: 'cancelled', at: '', by, note: null })

describe('formatFileSize', () => {
  it('uses MB from a million bytes and KB below', () => {
    expect(formatFileSize(2_400_000)).toBe('2.4 MB')
    expect(formatFileSize(820_400)).toBe('820 KB')
    expect(formatFileSize(12)).toBe('1 KB')
  })
})

describe('actorName', () => {
  it('names the viewer, the creator, the system and staff', () => {
    expect(actorName(event('system'), booking, 'usr_ibrahim')).toBe('Buhmol')
    expect(actorName(event('usr_ibrahim'), booking, 'usr_ibrahim')).toBe('You')
    expect(actorName(event('usr_tunde'), booking, 'usr_ibrahim')).toBe('Tunde Bakare')
    expect(actorName(event('usr_funke'), booking, 'usr_ibrahim')).toBe('Buhmol team')
  })
})
