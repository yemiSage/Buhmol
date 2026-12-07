/**
 * Service contracts: what the frontend needs from the backend, per domain.
 *
 * Screens and composables depend on these interfaces only. Two implementations exist:
 *   - services/mock: an in-browser backend with seeded data (the default today)
 *   - services/http: thin adapters over the REST API in docs/API.md
 *
 * Swapping backends never touches a component. Every method rejects with ApiError on failure.
 * Domains not listed yet (ads, payments, companies, reports, audit) are added in the phase that needs
 * them, and are already specified in docs/API.md.
 */
import type { ListParams, Paginated } from '@/types/api'
import type {
  Ad,
  Booking,
  BookingStatus,
  DayAvailability,
  Id,
  IsoDate,
  Kobo,
  Location,
  LocationPricing,
  LocationMockup,
  LocationStatus,
  PackageCode,
  PlatformSettings,
  Quote,
  RefundRule,
  User,
} from '@/types/domain'

import type {
  ForgotPasswordInput,
  LocationInput,
  RegisterInput,
  ResetPasswordInput,
  SignInInput,
} from './schemas'

export type {
  ForgotPasswordInput,
  LocationInput,
  RegisterInput,
  ResetPasswordInput,
  SignInInput,
} from './schemas'

// ------------------------------------------------------------------------------------ Auth

export interface Session {
  user: User
  expiresAt: string
}

export interface AuthService {
  updateProfile(input: import('./schemas').UpdateProfileInput): Promise<User>
  changePassword(input: import('./schemas').ChangePasswordInput): Promise<void>
  /** The signed-in user, or null for a visitor. Never throws UNAUTHENTICATED. */
  getSession(): Promise<Session | null>
  signIn(input: SignInInput): Promise<Session>
  signOut(): Promise<void>
  /** Accounts already authenticated in this browser; never arbitrary users. */
  listAccounts(): Promise<User[]>
  switchAccount(userId: Id): Promise<Session>
  /**
   * Creates an individual or company account (the person becomes the company's owner), signs them
   * in and sends a verification email. VALIDATION_ERROR on `email` if the address is taken.
   */
  register(input: RegisterInput): Promise<Session>
  /** Confirms the address from the emailed link. TOKEN_INVALID if the link is wrong, used or old. */
  verifyEmail(token: string): Promise<User>
  /** Signed-in, unverified users only. RATE_LIMITED within a minute of the last email. */
  resendVerification(): Promise<void>
  /**
   * Emails a reset link if the address has an account. Always succeeds, so the response never
   * reveals whether an email is registered.
   */
  requestPasswordReset(input: ForgotPasswordInput): Promise<void>
  /** Sets a new password from the emailed link and ends other sessions. TOKEN_INVALID as above. */
  resetPassword(input: ResetPasswordInput): Promise<void>
}

// ------------------------------------------------------------------------------------ Locations

export interface LocationFilters {
  status?: LocationStatus[]
}
export type LocationSortField = 'name' | 'area' | 'status' | 'createdAt'
export type LocationListParams = ListParams<LocationFilters, LocationSortField>

export interface LocationsService {
  /** Admin-managed scene image and screen placement for customer artwork previews. */
  updateMockup(id: Id, input: LocationMockup): Promise<Location>
  /** Visitors and customers see Active and Coming Soon only. Admins also see Inactive. */
  list(params?: LocationListParams): Promise<Paginated<Location>>
  getBySlug(slug: string): Promise<Location>
  /** Admin only. */
  create(input: LocationInput): Promise<Location>
  /** Admin only. */
  update(id: Id, input: Partial<LocationInput>): Promise<Location>
}

// ------------------------------------------------------------------------------------ Pricing and availability

export interface QuoteRequest {
  designAssistance?: boolean
  locationId: Id
  packageCode: PackageCode
  startDate: IsoDate
  endDate: IsoDate
}

export interface PricingService {
  getForLocation(locationId: Id): Promise<LocationPricing>
  /** Server-calculated price summary. Never compute totals in the browser. */
  quote(request: QuoteRequest): Promise<Quote>
}

export interface AvailabilityService {
  /** One entry per day from `from` to `to`, inclusive. Max 120 days per request. */
  getRange(locationId: Id, from: IsoDate, to: IsoDate): Promise<DayAvailability[]>
}

// ------------------------------------------------------------------------------------ Bookings

export interface BookingFilters {
  status?: BookingStatus[]
  locationId?: Id
  /** Bookings that overlap this date range. */
  from?: IsoDate
  to?: IsoDate
}
export type BookingSortField = 'createdAt' | 'startDate' | 'total' | 'status' | 'reference'
export type BookingListParams = ListParams<BookingFilters, BookingSortField>

export interface BookingsService {
  create(input: CreateBookingInput): Promise<Booking>
  /** Customers get their own (or their company's). Admins get all. */
  list(params?: BookingListParams): Promise<Paginated<Booking>>
  get(id: Id): Promise<Booking>
  /**
   * Whether the caller may cancel now, and what they would get back. The screen shows this before
   * asking to confirm, so the refund is never a surprise (PRD 4.4).
   */
  getCancellationTerms(id: Id): Promise<CancellationTerms>
  /** Applies the cancellation rules (PRD 6.4). Admins must give a reason. */
  cancel(id: Id, reason: string): Promise<Booking>
  /** Every ad uploaded for the booking, newest version first. */
  listAds(id: Id): Promise<Ad[]>
  /** A short-lived link to the payment receipt PDF. CONFLICT while nothing has been paid. */
  getReceipt(id: Id): Promise<Receipt>
}

export interface CancellationTerms {
  allowed: boolean
  /** Why not, written for the customer. Null when allowed. */
  blockedReason: string | null
  /** Last day a customer can cancel: the start date minus the cutoff. */
  lastDay: IsoDate
  /** What would be refunded now. 0 when nothing was paid. */
  refund: Kobo
  refundRule: RefundRule
}

export interface CreateBookingInput extends QuoteRequest {
  requestKey: string
  creative:
    | { kind: 'design'; brief: string }
    | {
        kind: 'upload'
        fileName: string
        mimeType: string
        sizeBytes: number
        width: number
        height: number
        durationSeconds: number
        mediaKey: string
      }
}

export interface PaymentsService {
  /** Hosted checkout in HTTP mode; simulated payment in mock mode. Never accepts card details. */
  checkout(
    bookingId: Id,
    method: import('@/types/domain').PaymentMethod,
  ): Promise<{ booking: Booking; redirectUrl?: string }>
}

export interface Receipt {
  url: string
  fileName: string
}

// ------------------------------------------------------------------------------------ Settings

export interface SettingsService {
  /** Admin and super admin. */
  get(): Promise<PlatformSettings>
  /** Super admin only. */
  update(
    patch: Partial<Omit<PlatformSettings, 'updatedAt' | 'updatedBy'>>,
  ): Promise<PlatformSettings>
}

// ------------------------------------------------------------------------------------ All services

export interface Services {
  auth: AuthService
  locations: LocationsService
  pricing: PricingService
  availability: AvailabilityService
  bookings: BookingsService
  payments: PaymentsService
  settings: SettingsService
}
