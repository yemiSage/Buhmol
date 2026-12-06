import type { LocationQuery } from 'vue-router'

import { BOOKING_STATUS_GROUPS, type BookingStatusGroup } from '@/lib/booking-status'
import type { BookingSortField } from '@/services'
import type { SortDirection } from '@/types/api'

/**
 * My bookings keeps its search, status group, location, sort and page in the URL, so Back from a
 * booking returns to the same list and a filtered list can be shared. Unknown values are ignored.
 */
export interface BookingsUrlState {
  q: string
  group: BookingStatusGroup | 'all'
  locationId: string
  page: number
  sort: { field: BookingSortField; direction: SortDirection } | undefined
}

const SORT_FIELDS: BookingSortField[] = ['createdAt', 'startDate', 'total', 'status', 'reference']
const first = (value: LocationQuery[string] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? ''

export function readBookingsUrl(query: LocationQuery): BookingsUrlState {
  const group = first(query.status)
  const page = Number.parseInt(first(query.page), 10)
  const [field, direction] = first(query.sort).split('.')
  return {
    q: first(query.q),
    group: BOOKING_STATUS_GROUPS.some((g) => g.key === group)
      ? (group as BookingStatusGroup)
      : 'all',
    locationId: first(query.location),
    page: Number.isFinite(page) && page > 0 ? page : 1,
    sort:
      SORT_FIELDS.includes(field as BookingSortField) &&
      (direction === 'asc' || direction === 'desc')
        ? { field: field as BookingSortField, direction }
        : undefined,
  }
}

/** Only non-default values, so the plain list keeps a clean URL. */
export function writeBookingsUrl(state: BookingsUrlState, defaultSortKey: string) {
  const sortKey = state.sort ? `${state.sort.field}.${state.sort.direction}` : ''
  return {
    ...(state.q ? { q: state.q } : {}),
    ...(state.group !== 'all' ? { status: state.group } : {}),
    ...(state.locationId ? { location: state.locationId } : {}),
    ...(sortKey && sortKey !== defaultSortKey ? { sort: sortKey } : {}),
    ...(state.page > 1 ? { page: String(state.page) } : {}),
  }
}
