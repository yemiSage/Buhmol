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
  }
}

/**
 * Route map. Pages load lazily, one chunk per route.
 *
 * Planned groups (added per phase, see docs/ARCHITECTURE.md, Routing):
 *   Phase 1  /  /locations  /locations/:slug  /advertising-policy  /ad-specifications  ...  layout: public
 *   Phase 2  /sign-in  /register  /account/...  /book/...                                    layout: portal
 *   Phase 3  /admin/...                                          roles: admin, super_admin   layout: admin
 */
export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/pages/HomePage.vue'),
    meta: { title: 'Digital billboard advertising in Lagos', layout: 'public' },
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
