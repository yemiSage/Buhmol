import type { Router } from 'vue-router'

import type { User } from '@/types/domain'

/**
 * The `redirect` query a sign-in link carries, if it is safe to follow: a path on this site.
 * Anything else ("https://evil.example", "//evil.example") is ignored, so the link can't be used
 * to send someone to another site after they sign in.
 */
export function safeRedirect(value: unknown): string | null {
  if (typeof value !== 'string') return null
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return null
  return value
}

/** Where a person lands after signing in when nothing asked for a page. */
export function homePathFor(user: User | null, router: Router): string {
  const exists = (path: string) => router.resolve(path).name !== 'not-found'
  if (!user) return '/'
  if (user.role === 'customer') return exists('/account') ? '/account' : '/'
  return exists('/admin') ? '/admin' : '/'
}
