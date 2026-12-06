import { useRouter, type RouteLocationRaw } from 'vue-router'

/**
 * Links to pages that later work adds (locations, sign in, policies). While a page's route doesn't
 * exist yet, the link uses `fallback` (usually a section of the home page) so it never lands on
 * Not found. Once the route exists, the link goes there with no change here.
 *
 *   const planned = usePlannedRoute()
 *   planned('/locations', { path: '/', hash: '#locations' })
 */
export function usePlannedRoute() {
  const router = useRouter()
  return (path: string, fallback?: RouteLocationRaw): RouteLocationRaw =>
    fallback && router.resolve(path).name === 'not-found' ? fallback : path
}

/** Whether a page exists yet, for links that have nowhere sensible to fall back to. */
export function useRouteExists() {
  const router = useRouter()
  return (path: string): boolean => router.resolve(path).name !== 'not-found'
}
