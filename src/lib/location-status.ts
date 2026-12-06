import type { LocationStatus } from '@/types/domain'

import type { LozengeAppearance } from './booking-status'

/** A location's status, with the one label and colour every screen uses (PRD 6, admin locations). */
export const LOCATION_STATUS: Record<
  LocationStatus,
  { label: string; appearance: LozengeAppearance }
> = {
  active: { label: 'Active', appearance: 'success' },
  coming_soon: { label: 'Coming soon', appearance: 'new' },
  inactive: { label: 'Inactive', appearance: 'default' },
}
