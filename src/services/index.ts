import type { Services } from './contracts'
import { httpServices } from './http'
import { mockServices } from './mock'

/**
 * The app's single entry point to data. Import `api` and call it:
 *
 *   const page = await api.locations.list({ q: 'lekki', page: 1 })
 *
 * The backend is chosen at build time from VITE_API_MODE. Vite inlines the value, so a production
 * build with VITE_API_MODE=http drops the mock layer and its seed data from the bundle.
 */
export const api: Services = import.meta.env.VITE_API_MODE === 'http' ? httpServices : mockServices

export type * from './contracts'
