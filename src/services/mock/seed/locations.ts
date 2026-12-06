import { DEFAULT_DURATION_PRICES, SLOT_PACKAGES } from '@/lib/pricing'
import type { BlockedPeriod, Location, LocationPricing } from '@/types/domain'

/**
 * PLACEHOLDER locations. The PRD says three Lagos locations but doesn't name them (open item:
 * "Launch locations"). Names, sizes, resolutions and audiences here are illustrative only.
 */
const created = '2026-09-01T09:00:00+01:00'

export const seedLocations: Location[] = [
  {
    id: 'loc_lekki',
    slug: 'lekki-admiralty-way',
    name: 'Admiralty Way, Lekki',
    area: 'Lekki Phase 1',
    address: 'Admiralty Way, by the Lekki Phase 1 roundabout, Lagos',
    coordinates: { lat: 6.4474, lng: 3.4723 },
    photos: [
      {
        id: 'pho_lekki_1',
        url: '/mock/location-placeholder.svg',
        alt: 'Billboard on Admiralty Way, day view',
      },
      {
        id: 'pho_lekki_2',
        url: '/mock/location-placeholder.svg',
        alt: 'Billboard on Admiralty Way, night view',
      },
    ],
    screenSize: '12m × 4m',
    resolution: '1920 × 640',
    orientation: 'landscape',
    operatingHours: '24 hours, every day',
    estimatedDailyAudience: 180_000,
    status: 'active',
    slotCapacity: 8,
    fromPricePerMonth: 187_500_000,
    createdAt: created,
    updatedAt: created,
  },
  {
    id: 'loc_ikeja',
    slug: 'ikeja-allen-avenue',
    name: 'Allen Avenue, Ikeja',
    area: 'Ikeja',
    address: 'Allen Avenue roundabout, Ikeja, Lagos',
    coordinates: { lat: 6.6018, lng: 3.3515 },
    photos: [
      {
        id: 'pho_ikeja_1',
        url: '/mock/location-placeholder.svg',
        alt: 'Billboard at Allen Avenue roundabout',
      },
    ],
    screenSize: '10m × 5m',
    resolution: '1920 × 960',
    orientation: 'landscape',
    operatingHours: '24 hours, every day',
    estimatedDailyAudience: null,
    status: 'active',
    slotCapacity: 8,
    fromPricePerMonth: 187_500_000,
    createdAt: created,
    updatedAt: created,
  },
  {
    id: 'loc_vi',
    slug: 'victoria-island-ahmadu-bello-way',
    name: 'Ahmadu Bello Way, Victoria Island',
    area: 'Victoria Island',
    address: 'Ahmadu Bello Way, near Bar Beach, Victoria Island, Lagos',
    coordinates: { lat: 6.4281, lng: 3.4219 },
    photos: [
      {
        id: 'pho_vi_1',
        url: '/mock/location-placeholder.svg',
        alt: 'Planned billboard site on Ahmadu Bello Way',
      },
    ],
    screenSize: '14m × 4m',
    resolution: '2240 × 640',
    orientation: 'landscape',
    operatingHours: '24 hours, every day',
    estimatedDailyAudience: null,
    status: 'coming_soon',
    slotCapacity: 8,
    fromPricePerMonth: 187_500_000,
    createdAt: created,
    updatedAt: created,
  },
]

export const seedPricing: LocationPricing[] = seedLocations.map((location) => ({
  locationId: location.id,
  currency: 'NGN',
  packages: SLOT_PACKAGES,
  durations: DEFAULT_DURATION_PRICES,
  updatedAt: created,
}))

export function seedBlockedPeriods(
  today: string,
  addDays: (d: string, n: number) => string,
): BlockedPeriod[] {
  return [
    {
      id: 'blk_lekki_maintenance',
      locationId: 'loc_lekki',
      startDate: addDays(today, 18),
      endDate: addDays(today, 19),
      slots: 8,
      reason: 'Screen maintenance',
      createdBy: 'usr_funke',
      createdAt: created,
    },
  ]
}
