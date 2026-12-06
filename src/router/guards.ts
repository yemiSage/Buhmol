import type { Router } from 'vue-router'

import { homePathFor, safeRedirect } from '@/lib/auth-redirect'
import { useSessionStore } from '@/stores/session'

const APP_NAME = 'Buhmol Media'

export function installGuards(router: Router) {
  router.beforeEach(async (to) => {
    const session = useSessionStore()
    const needsSession = to.meta.requiresAuth || to.meta.roles || to.meta.guestOnly

    // Public pages don't wait for the session check; protected ones do.
    if (!needsSession) {
      void session.ensureLoaded()
      return true
    }
    await session.ensureLoaded()

    if (to.meta.guestOnly) {
      return session.isSignedIn
        ? (safeRedirect(to.query.redirect) ?? homePathFor(session.user, router))
        : true
    }
    if (!session.isSignedIn) {
      return router.hasRoute('sign-in')
        ? { name: 'sign-in', query: { redirect: to.fullPath } }
        : { name: 'home' }
    }
    if (to.meta.roles && !session.hasRole(...to.meta.roles)) {
      return { name: 'access-denied', query: { from: to.fullPath } }
    }
    return true
  })

  router.afterEach((to) => {
    document.title = to.meta.title ? `${to.meta.title} · ${APP_NAME}` : APP_NAME
  })

  // A new deploy can remove old route chunks. Reload once to pick up the new build.
  router.onError((error, to) => {
    const chunkFailed =
      /Failed to fetch dynamically imported module|Importing a module script failed/.test(
        String(error?.message),
      )
    if (chunkFailed && !sessionStorage.getItem('buhmol.chunk-reload')) {
      sessionStorage.setItem('buhmol.chunk-reload', '1')
      window.location.assign(to.fullPath)
    }
  })
}
