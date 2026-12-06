import { env } from '@/config/env'
import type { ApiErrorCode } from '@/types/api'

/**
 * Runtime knobs for the mock backend, changed from the dev controls panel. Kept outside Pinia so the
 * service layer has no dependency on UI state.
 */
export interface MockControls {
  latencyMs: number
  errorRate: number
  /** The next request fails with this code, then it resets. */
  failNext: ApiErrorCode | null
}

const STORAGE_KEY = 'buhmol.mock.controls'

function load(): MockControls {
  const defaults: MockControls = {
    latencyMs: env.mockLatencyMs,
    errorRate: env.mockErrorRate,
    failNext: null,
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? { ...defaults, ...JSON.parse(saved), failNext: null } : defaults
  } catch {
    return defaults
  }
}

let controls: MockControls | null = null

export function getMockControls(): MockControls {
  controls ??= load()
  return controls
}

export function setMockControls(patch: Partial<MockControls>) {
  controls = { ...getMockControls(), ...patch }
  try {
    const { failNext: _ignored, ...persisted } = controls
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted))
  } catch {
    // Storage can be unavailable (private mode). Controls still work for this session.
  }
}
