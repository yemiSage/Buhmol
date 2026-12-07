/**
 * Domain entities, as the API returns them.
 *
 * These types are the frontend half of the API contract (docs/API.md). The backend must return
 * exactly these shapes. Money is always an integer in kobo (₦1 = 100 kobo) to avoid floating-point
 * errors. Dates are ISO 8601 strings: `YYYY-MM-DD` for calendar days, full timestamps for moments.
 */

/** ISO calendar date, e.g. "2026-12-24". Booking dates are whole days in Africa/Lagos. */
export type IsoDate = string
/** ISO 8601 timestamp with offset, e.g. "2026-12-06T10:15:00+01:00". */
export type IsoDateTime = string
/** Integer amount in kobo. ₦1,875,000 = 187_500_000. */
export type Kobo = number
export type Id = string

// ------------------------------------------------------------------------------------ Users

/** Platform role (PRD section 4). Visitors have no account. */
export type UserRole = 'customer' | 'admin' | 'super_admin'
export type AccountType = 'individual' | 'company'
/** Role inside a company account (PRD section 5.3). */
export type CompanyRole = 'owner' | 'manager' | 'member'
export type AccountStatus = 'active' | 'suspended'

export interface User {
  notifications?: { bookingUpdates: boolean; productUpdates: boolean }
  id: Id
  name: string
  email: string
  phone: string
  role: UserRole
  /** Customers only. */
  accountType: AccountType | null
  /** Customers on a company account only. */
  companyId: Id | null
  companyRole: CompanyRole | null
  emailVerified: boolean
  status: AccountStatus
  createdAt: IsoDateTime
}

export interface Company {
  id: Id
  name: string
  /** CAC registration number. Optional at MVP. */
  cacNumber: string | null
  email: string
  phone: string
  address: string
  status: AccountStatus
  createdAt: IsoDateTime
}

// ------------------------------------------------------------------------------------ Locations

export type LocationStatus = 'active' | 'coming_soon' | 'inactive'
export type ScreenOrientation = 'landscape' | 'portrait'

export interface LocationPhoto {
  id: Id
  url: string
  alt: string
}

export type MockupPoint = [number, number]
export interface LocationMockup {
  imageUrl: string | null
  mediaKey: string | null
  imageWidth: number
  imageHeight: number
  /** Clockwise normalised corners: top-left, top-right, bottom-right, bottom-left. */
  screenCorners: [MockupPoint, MockupPoint, MockupPoint, MockupPoint]
  screenAspectRatio: number
  illustrative: boolean
}

export interface Location {
  mockup?: LocationMockup
  id: Id
  slug: string
  name: string
  /** Short area label for cards, e.g. "Lekki Phase 1". */
  area: string
  address: string
  coordinates: { lat: number; lng: number }
  photos: LocationPhoto[]
  /** Physical screen size as shown to customers, e.g. "12m × 4m". */
  screenSize: string
  /** Pixel resolution ads must match, e.g. "1920 × 640". */
  resolution: string
  orientation: ScreenOrientation
  /** Human-readable, e.g. "24 hours, every day". */
  operatingHours: string
  /** Estimated daily audience. Null when not known (PRD BC-02). */
  estimatedDailyAudience: number | null
  status: LocationStatus
  /** Slots in the loop, 8 by default (PRD 6.2). */
  slotCapacity: number
  /** Lowest single-slot monthly price, for "from ₦X" teasers. */
  fromPricePerMonth: Kobo
  createdAt: IsoDateTime
  updatedAt: IsoDateTime
}

// ------------------------------------------------------------------------------------ Pricing

export type PackageCode = 'full' | 'half' | 'quarter' | 'single'

/** A share of the loop (PRD 6.2: monthly packages). */
export interface SlotPackage {
  code: PackageCode
  name: string
  slots: number
  /** Share of screen time, 0 to 1. */
  share: number
  playsPerDay: number
}

export type DurationTier = 'day' | 'week' | 'month' | 'quarter'

/** Per-slot price for a duration tier at one location (PRD 6.2: duration pricing). */
export interface DurationPrice {
  tier: DurationTier
  days: number
  pricePerSlot: Kobo
}

export interface LocationPricing {
  locationId: Id
  currency: 'NGN'
  packages: SlotPackage[]
  durations: DurationPrice[]
  updatedAt: IsoDateTime
}

/** Price summary for a proposed booking (PRD 5.4 step 3). Computed by the server. */
export interface Quote {
  screenTotal?: Kobo
  designFee?: Kobo
  locationId: Id
  packageCode: PackageCode
  slots: number
  startDate: IsoDate
  endDate: IsoDate
  days: number
  /** Effective price per slot per day used for this quote. */
  dailyRatePerSlot: Kobo
  /** Which tier the rate came from. */
  appliedTier: DurationTier
  total: Kobo
  currency: 'NGN'
}

// ------------------------------------------------------------------------------------ Availability

export interface DayAvailability {
  date: IsoDate
  capacity: number
  /** Slots on confirmed bookings (paid, any status before Completed). */
  booked: number
  /** Slots on active holds (Pending payment, hold not expired). */
  held: number
  /** Slots blocked by admins (maintenance, reserved campaigns). */
  blocked: number
  /** capacity - booked - held - blocked, never below 0. */
  free: number
}

export interface BlockedPeriod {
  id: Id
  locationId: Id
  startDate: IsoDate
  endDate: IsoDate
  slots: number
  reason: string
  createdBy: Id
  createdAt: IsoDateTime
}

// ------------------------------------------------------------------------------------ Bookings

/** The 9 booking statuses (PRD 6.1). Customers and admins see the same names. */
export type BookingStatus =
  | 'pending_payment'
  | 'awaiting_review'
  | 'approved'
  | 'scheduled'
  | 'live'
  | 'completed'
  | 'rejected'
  | 'expired'
  | 'cancelled'

export type PaymentStatus = 'unpaid' | 'paid' | 'refunded' | 'partially_refunded' | 'failed'

export interface BookingStatusEvent {
  status: BookingStatus
  at: IsoDateTime
  /** "system", or the id of the user who made the change. */
  by: Id | 'system'
  note: string | null
}

export interface Booking {
  /** Null design fee means a separate quote is required before payment. */
  designRequest?: { brief: string; fee: Kobo | null }
  paymentMethod?: PaymentMethod
  paidAt?: IsoDateTime
  creationKey?: string
  id: Id
  /** Customer-facing reference, e.g. "BHM-24A7K2". */
  reference: string
  locationId: Id
  locationName: string
  packageCode: PackageCode
  slots: number
  startDate: IsoDate
  endDate: IsoDate
  status: BookingStatus
  paymentStatus: PaymentStatus
  total: Kobo
  /** The customer who owns it, or the company account. */
  ownerType: AccountType
  ownerId: Id
  ownerName: string
  /** Who created it (a company member, or an admin on behalf of a customer). */
  createdBy: Id
  createdByName: string
  /** Set while status is pending_payment. */
  holdExpiresAt: IsoDateTime | null
  currentAdId: Id | null
  rejectionReason: string | null
  rejectionNote: string | null
  cancellationReason: string | null
  history: BookingStatusEvent[]
  createdAt: IsoDateTime
  updatedAt: IsoDateTime
}

// ------------------------------------------------------------------------------------ Ads and screening

export type AdMediaType = 'image' | 'video'
export type AdReviewStatus =
  'screening' | 'awaiting_review' | 'approved' | 'rejected' | 'superseded'

export interface ScreeningFlag {
  category: string
  /** Blocking flags stop automatic approval (PRD 7.1). */
  severity: 'blocking' | 'advisory'
  confidence: number
}

export interface ScreeningResult {
  /** 0 to 1. Null when screening failed or timed out. */
  score: number | null
  flags: ScreeningFlag[]
  outcome: 'passed' | 'needs_review' | 'failed'
  completedAt: IsoDateTime | null
}

export interface Ad {
  /** Browser-stored upload used by the local mock. */
  localMediaKey?: string
  id: Id
  bookingId: Id
  fileName: string
  mediaType: AdMediaType
  mimeType: string
  sizeBytes: number
  width: number
  height: number
  /** Seconds. Images use the slot length. */
  durationSeconds: number
  /** Signed, short-lived URL (PRD 10.1). */
  previewUrl: string
  reviewStatus: AdReviewStatus
  screening: ScreeningResult | null
  /** Version number, 1 for the first upload, +1 per replacement (PRD 7.4). */
  version: number
  uploadedAt: IsoDateTime
}

// ------------------------------------------------------------------------------------ Payments

export type PaymentMethod = 'card' | 'bank_transfer' | 'ussd'
export type PaymentGateway = 'paystack' | 'flutterwave'

export interface Payment {
  id: Id
  bookingId: Id
  bookingReference: string
  amount: Kobo
  method: PaymentMethod | null
  gateway: PaymentGateway
  gatewayReference: string
  status: 'pending' | 'succeeded' | 'failed'
  paidAt: IsoDateTime | null
  createdAt: IsoDateTime
}

export interface Refund {
  id: Id
  paymentId: Id
  bookingId: Id
  amount: Kobo
  reason: string
  status: 'pending' | 'succeeded' | 'failed'
  gatewayReference: string | null
  createdBy: Id
  createdAt: IsoDateTime
}

// ------------------------------------------------------------------------------------ Settings and audit

export type ApprovalMode = 'automatic' | 'manual'
export type RefundRule = 'full' | 'partial' | 'none'

/** Super admin settings (PRD section 8, Settings). */
export interface PlatformSettings {
  approvalMode: ApprovalMode
  /** Auto-approve only when the AI score is at or above this, 0 to 1. */
  aiScoreThreshold: number
  blockingFlagCategories: string[]
  /** Slot hold length, default 15 minutes (TBC). */
  holdMinutes: number
  /** Customers can cancel until this many days before the start date. */
  cancellationCutoffDays: number
  refundRule: RefundRule
  /** For `partial`, the share refunded, 0 to 1. */
  partialRefundShare: number
  updatedAt: IsoDateTime
  updatedBy: Id
}

export interface AuditEntry {
  id: Id
  actorId: Id
  actorName: string
  entityType: 'booking' | 'ad' | 'price' | 'location' | 'setting' | 'customer' | 'company'
  entityId: Id
  action: string
  /** Changed fields, before and after. */
  changes: Record<string, { from: unknown; to: unknown }>
  reason: string | null
  at: IsoDateTime
}
