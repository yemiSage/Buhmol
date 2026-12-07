import type { Paginated } from '@/types/api'
import type {
  Ad,
  Booking,
  DayAvailability,
  Location,
  LocationPricing,
  PlatformSettings,
  Quote,
  User,
} from '@/types/domain'

import type { CancellationTerms, Receipt, Services, Session } from '../contracts'
import { http, listQuery } from './client'

/**
 * HTTP implementations of the service contracts, one line per endpoint in docs/API.md.
 * Not used until VITE_API_MODE=http. When the backend lands, check each path here against it.
 */
export const httpServices: Services = {
  payments: {
    checkout: (bookingId, method) =>
      http.post<{ booking: Booking; redirectUrl?: string }>('/payments/checkout', {
        bookingId,
        method,
      }),
  },
  auth: {
    updateProfile: (input) => http.patch<User>('/auth/profile', input),
    changePassword: (input) => http.post<void>('/auth/change-password', input),
    getSession: () => http.get<Session | null>('/auth/session'),
    signIn: (input) => http.post<Session>('/auth/sign-in', input),
    signOut: () => http.post<void>('/auth/sign-out'),
    listAccounts: () => http.get<User[]>('/auth/accounts'),
    switchAccount: (userId) => http.post<Session>('/auth/switch-account', { userId }),
    register: (input) => http.post<Session>('/auth/register', input),
    verifyEmail: (token) => http.post<User>('/auth/verify-email', { token }),
    resendVerification: () => http.post<void>('/auth/resend-verification'),
    requestPasswordReset: (input) => http.post<void>('/auth/forgot-password', input),
    resetPassword: (input) => http.post<void>('/auth/reset-password', input),
  },
  locations: {
    updateMockup: (id, input) => http.patch<Location>(`/admin/locations/${id}/mockup`, input),
    list: (params) => http.get<Paginated<Location>>('/locations', { query: listQuery(params) }),
    getBySlug: (slug) => http.get<Location>(`/locations/${encodeURIComponent(slug)}`),
    create: (input) => http.post<Location>('/admin/locations', input),
    update: (id, input) => http.patch<Location>(`/admin/locations/${id}`, input),
  },
  pricing: {
    getForLocation: (locationId) => http.get<LocationPricing>(`/locations/${locationId}/pricing`),
    quote: (request) => http.post<Quote>('/quotes', request),
  },
  availability: {
    getRange: (locationId, from, to) =>
      http.get<DayAvailability[]>(`/locations/${locationId}/availability`, { query: { from, to } }),
  },
  bookings: {
    create: (input) => http.post<Booking>('/bookings', input),
    list: (params) => http.get<Paginated<Booking>>('/bookings', { query: listQuery(params) }),
    get: (id) => http.get<Booking>(`/bookings/${id}`),
    getCancellationTerms: (id) => http.get<CancellationTerms>(`/bookings/${id}/cancellation`),
    cancel: (id, reason) => http.post<Booking>(`/bookings/${id}/cancel`, { reason }),
    listAds: (id) => http.get<Ad[]>(`/bookings/${id}/ads`),
    getReceipt: (id) => http.get<Receipt>(`/bookings/${id}/receipt`),
  },
  settings: {
    get: () => http.get<PlatformSettings>('/admin/settings'),
    update: (patch) => http.patch<PlatformSettings>('/admin/settings', patch),
  },
}
