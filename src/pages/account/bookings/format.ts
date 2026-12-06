import type { Booking, BookingStatusEvent, Id } from '@/types/domain'

/** 2.4 MB, 820 KB. Ad files are small enough that GB never comes up. */
export function formatFileSize(bytes: number): string {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1000))} KB`
}

/**
 * Who made a status change, as a customer should read it. Customers can't look up other users, so
 * anyone who isn't them or the booking's creator is Buhmol staff.
 */
export function actorName(event: BookingStatusEvent, booking: Booking, viewerId: Id | undefined) {
  if (event.by === 'system') return 'Buhmol'
  if (event.by === viewerId) return 'You'
  if (event.by === booking.createdBy) return booking.createdByName
  return 'Buhmol team'
}
