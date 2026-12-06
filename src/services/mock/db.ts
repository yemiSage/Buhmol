import { addDays, todayInLagos } from '@/lib/dates'
import type {
  Ad,
  BlockedPeriod,
  Booking,
  Company,
  Location,
  LocationPricing,
  PlatformSettings,
  User,
} from '@/types/domain'

import { seedAds } from './seed/ads'
import { seedBookings } from './seed/bookings'
import { seedBlockedPeriods, seedLocations, seedPricing } from './seed/locations'
import { seedCompanies, seedUsers } from './seed/people'

/**
 * The mock database: plain arrays, created from seed data on first use and saved to localStorage so
 * changes survive a refresh. Bump SCHEMA_VERSION whenever the shape of seed data changes; stale
 * saved data is then discarded and re-seeded.
 */
const SCHEMA_VERSION = 3
const STORAGE_KEY = 'buhmol.mock.db'

export interface MockDb {
  version: number
  seededAt: string
  users: User[]
  companies: Company[]
  locations: Location[]
  pricing: LocationPricing[]
  blockedPeriods: BlockedPeriod[]
  bookings: Booking[]
  ads: Ad[]
  settings: PlatformSettings
  /** token -> userId */
  sessions: Record<string, string>
  /** userId -> password, for accounts created or reset in the mock. Seeded users use MOCK_PASSWORD. */
  passwords: Record<string, string>
  /** One-time links sent by email: email verification and password reset. */
  emailTokens: MockEmailToken[]
}

export interface MockEmailToken {
  token: string
  kind: 'verify_email' | 'reset_password'
  userId: string
  email: string
  createdAt: string
  expiresAt: string
  usedAt: string | null
}

function createSeed(now = new Date()): MockDb {
  const today = todayInLagos(now)
  const bookings = seedBookings(today, seedUsers, seedLocations, now)
  return {
    version: SCHEMA_VERSION,
    seededAt: now.toISOString(),
    users: structuredClone(seedUsers),
    companies: structuredClone(seedCompanies),
    locations: structuredClone(seedLocations),
    pricing: structuredClone(seedPricing),
    blockedPeriods: seedBlockedPeriods(today, addDays),
    bookings,
    ads: seedAds(bookings),
    settings: {
      approvalMode: 'automatic',
      aiScoreThreshold: 0.85,
      blockingFlagCategories: ['nsfw', 'violence', 'hate_symbols', 'weapons', 'drugs'],
      holdMinutes: 15,
      cancellationCutoffDays: 7,
      refundRule: 'full',
      partialRefundShare: 0.5,
      updatedAt: now.toISOString(),
      updatedBy: 'usr_chinedu',
    },
    sessions: {},
    passwords: {},
    emailTokens: [],
  }
}

let db: MockDb | null = null

function load(): MockDb {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as MockDb
      if (parsed.version === SCHEMA_VERSION) return parsed
    }
  } catch {
    // Corrupt or unavailable storage: fall through to a fresh seed.
  }
  return createSeed()
}

/** Lazily loaded, so importing the mock layer has no side effects. */
export function getDb(): MockDb {
  db ??= load()
  return db
}

/** Call after every write. */
export function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(getDb()))
  } catch {
    // Quota or private mode: data still lives in memory until the tab closes.
  }
}

/** Back to the seed data. Used by the dev controls panel and tests. */
export function resetDb(now?: Date) {
  db = createSeed(now)
  persist()
}
