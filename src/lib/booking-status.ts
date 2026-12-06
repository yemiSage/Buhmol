import type { BookingStatus } from '@/types/domain'

export type LozengeAppearance = 'default' | 'success' | 'removed' | 'inprogress' | 'new' | 'moved'

interface StatusMeta {
  label: string
  /** One line a customer understands. */
  description: string
  appearance: LozengeAppearance
  /** Bold lozenges are for the one status that most needs attention: Live. */
  bold: boolean
}

/**
 * The single source of booking status labels and colours (PRD 6.1). Customers and admins see the
 * same names, so every screen reads from here.
 */
export const BOOKING_STATUS: Record<BookingStatus, StatusMeta> = {
  pending_payment: {
    label: 'Pending payment',
    description: 'Slot held, payment not yet confirmed',
    appearance: 'moved',
    bold: false,
  },
  awaiting_review: {
    label: 'Awaiting review',
    description: 'Paid. Your ad is being checked',
    appearance: 'inprogress',
    bold: false,
  },
  approved: {
    label: 'Approved',
    description: 'Your ad passed review',
    appearance: 'success',
    bold: false,
  },
  scheduled: {
    label: 'Scheduled',
    description: 'Approved and waiting for its start date',
    appearance: 'new',
    bold: false,
  },
  live: {
    label: 'Live',
    description: 'Playing now, inside its booked dates',
    appearance: 'success',
    bold: true,
  },
  completed: {
    label: 'Completed',
    description: 'Booked dates have ended',
    appearance: 'default',
    bold: false,
  },
  rejected: {
    label: 'Rejected',
    description: 'Ad failed review. Upload a replacement',
    appearance: 'removed',
    bold: false,
  },
  expired: {
    label: 'Expired',
    description: 'Slot hold ended before payment',
    appearance: 'default',
    bold: false,
  },
  cancelled: {
    label: 'Cancelled',
    description: 'Cancelled by the customer or an admin',
    appearance: 'default',
    bold: false,
  },
}

export const BOOKING_STATUS_ORDER: BookingStatus[] = [
  'pending_payment',
  'awaiting_review',
  'approved',
  'scheduled',
  'live',
  'completed',
  'rejected',
  'expired',
  'cancelled',
]
