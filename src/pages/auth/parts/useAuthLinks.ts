import { computed } from 'vue'
import { useRoute, useRouter, type RouteLocationRaw } from 'vue-router'

import { homePathFor, safeRedirect } from '@/lib/auth-redirect'
import type { User } from '@/types/domain'

/**
 * Links between auth screens keep the page the person was heading to (`?redirect=`), and
 * `finish` sends them there, or to their dashboard, once they are signed in.
 */
export function useAuthLinks() {
  const route = useRoute()
  const router = useRouter()
  const redirect = computed(() => safeRedirect(route.query.redirect))

  function linkTo(name: string, query: Record<string, string> = {}): RouteLocationRaw {
    return { name, query: { ...(redirect.value ? { redirect: redirect.value } : {}), ...query } }
  }

  function destinationFor(user: User | null) {
    return redirect.value ?? homePathFor(user, router)
  }

  function finish(user: User | null) {
    return router.replace(destinationFor(user))
  }

  return { redirect, linkTo, destinationFor, finish }
}
