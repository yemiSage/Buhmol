import type { AdReviewStatus, BookingStatus, PaymentStatus } from '@/types/domain'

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

export type BookingStatusGroup = 'attention' | 'progress' | 'live' | 'done'

/**
 * The 9 statuses grouped the way a customer thinks about them: what needs me, what's coming,
 * what's playing, what's over. Used by the overview chart and the My bookings filter.
 */
export const BOOKING_STATUS_GROUPS: {
  key: BookingStatusGroup
  label: string
  statuses: BookingStatus[]
}[] = [
  { key: 'attention', label: 'Needs you', statuses: ['pending_payment', 'rejected'] },
  { key: 'progress', label: 'In progress', statuses: ['awaiting_review', 'approved', 'scheduled'] },
  { key: 'live', label: 'Live', statuses: ['live'] },
  { key: 'done', label: 'Finished', statuses: ['completed', 'expired', 'cancelled'] },
]

export const PAYMENT_STATUS: Record<
  PaymentStatus,
  { label: string; appearance: LozengeAppearance }
> = {
  unpaid: { label: 'Unpaid', appearance: 'moved' },
  paid: { label: 'Paid', appearance: 'success' },
  refunded: { label: 'Refunded', appearance: 'default' },
  partially_refunded: { label: 'Part refunded', appearance: 'default' },
  failed: { label: 'Payment failed', appearance: 'removed' },
}

/** Ad review states as customers see them. `screening` and `awaiting_review` read the same. */
export const AD_REVIEW_STATUS: Record<
  AdReviewStatus,
  { label: string; appearance: LozengeAppearance }
> = {
  screening: { label: 'In review', appearance: 'inprogress' },
  awaiting_review: { label: 'In review', appearance: 'inprogress' },
  approved: { label: 'Approved', appearance: 'success' },
  rejected: { label: 'Rejected', appearance: 'removed' },
  superseded: { label: 'Replaced', appearance: 'default' },
}
