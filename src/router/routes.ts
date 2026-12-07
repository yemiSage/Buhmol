import type { RouteRecordRaw } from 'vue-router'

import type { LayoutName } from '@/layouts'
import type { UserRole } from '@/types/domain'

declare module 'vue-router' {
  interface RouteMeta {
    /** Page title, shown as "{title} · Buhmol Media". */
    title?: string
    /** Shell to render the page in. Defaults to `blank`. */
    layout?: LayoutName
    /** Visitors are sent to sign in. */
    requiresAuth?: boolean
    /** Signed-in users without one of these roles see Access denied. */
    roles?: UserRole[]
    /** Signed-in people are sent on to their dashboard (sign in, register, password reset). */
    guestOnly?: boolean
    /** Shown in the auth overlay, over the home page. */
    overlay?: boolean
    /** Portal breadcrumb between "Account" and this page. */
    parent?: { label: string; to: string }
  }
}

/**
 * Route map. Pages load lazily, one chunk per route.
 *
 * Planned groups (added per phase, see docs/ARCHITECTURE.md, Routing):
 *   Phase 1  /  /locations  /locations/:slug  /advertising-policy  /ad-specifications  ...  layout: public
 *   Phase 2  /sign-in  /register  ... (overlay on home)   /account/...  /book/...           layout: portal
 *   Phase 3  /admin/...                                          roles: admin, super_admin   layout: admin
 */
// One loader for every route that shows the home page, so moving between them keeps the page.
const HomePage = () => import('@/pages/HomePage.vue')

/**
 * Auth screens open as an overlay on top of the home page (named view `overlay`, rendered by
 * PublicLayout). Their URLs are real, so links to them work and Back closes them.
 */
function authRoute(
  path: string,
  name: string,
  page: () => Promise<unknown>,
  title: string,
  guestOnly = true,
): RouteRecordRaw {
  return {
    path,
    name,
    components: { default: HomePage, overlay: page as () => Promise<never> },
    meta: { title, layout: 'public', overlay: true, guestOnly },
  }
}

export const routes: RouteRecordRaw[] = [
  { path: '/admin', name: 'admin-home', redirect: '/admin/mockups' },
  {
    path: '/admin/mockups',
    name: 'admin-mockups',
    component: () => import('@/pages/admin/MockupTemplatesPage.vue'),
    meta: {
      title: 'Location mockups',
      layout: 'portal',
      requiresAuth: true,
      roles: ['admin', 'super_admin'],
    },
  },
  {
    path: '/account/settings',
    name: 'account-settings',
    component: () => import('@/pages/account/settings/SettingsPage.vue'),
    meta: { title: 'Settings', layout: 'portal', requiresAuth: true, roles: ['customer'] },
  },
  {
    path: '/book',
    name: 'book-screen',
    component: () => import('@/pages/account/booking/BookScreenPage.vue'),
    meta: { title: 'Book a screen', layout: 'portal', requiresAuth: true, roles: ['customer'] },
  },
  {
    path: '/account/preview',
    name: 'account-preview',
    component: () => import('@/pages/account/booking/MockupPage.vue'),
    meta: { title: 'View mockup', layout: 'portal', requiresAuth: true, roles: ['customer'] },
  },
  {
    path: '/account/payments',
    name: 'account-payments',
    component: () => import('@/pages/account/payments/PaymentsPage.vue'),
    meta: { title: 'Payments', layout: 'portal', requiresAuth: true, roles: ['customer'] },
  },
  {
    path: '/',
    name: 'home',
    component: HomePage,
    meta: { title: 'Digital billboard advertising in Lagos', layout: 'public' },
  },
  authRoute('/sign-in', 'sign-in', () => import('@/pages/auth/SignInPage.vue'), 'Sign in'),
  authRoute(
    '/register',
    'register',
    () => import('@/pages/auth/RegisterPage.vue'),
    'Create an account',
  ),
  authRoute(
    '/forgot-password',
    'forgot-password',
    () => import('@/pages/auth/ForgotPasswordPage.vue'),
    'Reset your password',
  ),
  authRoute(
    '/reset-password',
    'reset-password',
    () => import('@/pages/auth/ResetPasswordPage.vue'),
    'Set a new password',
  ),
  authRoute(
    '/verify-email',
    'verify-email',
    () => import('@/pages/auth/VerifyEmailPage.vue'),
    'Confirm your email',
    false,
  ),
  {
    path: '/account',
    name: 'account',
    component: () => import('@/pages/account/OverviewPage.vue'),
    meta: { title: 'Overview', layout: 'portal', requiresAuth: true, roles: ['customer'] },
  },
  {
    path: '/account/bookings',
    name: 'account-bookings',
    component: () => import('@/pages/account/bookings/BookingsPage.vue'),
    meta: { title: 'My bookings', layout: 'portal', requiresAuth: true, roles: ['customer'] },
  },
  {
    path: '/account/bookings/:id',
    name: 'account-booking',
    component: () => import('@/pages/account/bookings/BookingDetailPage.vue'),
    meta: {
      title: 'Booking details',
      layout: 'portal',
      requiresAuth: true,
      roles: ['customer'],
      parent: { label: 'My bookings', to: '/account/bookings' },
    },
  },
  // Static check, so production builds leave the showcase out.
  ...(import.meta.env.VITE_ENABLE_DEV_TOOLS === 'true'
    ? [
        {
          path: '/design-system',
          name: 'design-system',
          component: () => import('@/pages/design-system/DesignSystemPage.vue'),
          meta: { title: 'Design system' },
        } satisfies RouteRecordRaw,
      ]
    : []),
  {
    path: '/access-denied',
    name: 'access-denied',
    component: () => import('@/pages/AccessDeniedPage.vue'),
    meta: { title: 'Access denied' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/NotFoundPage.vue'),
    meta: { title: 'Page not found' },
  },
]
