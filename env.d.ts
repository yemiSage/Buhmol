/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** `mock` serves every request from the in-browser mock backend. `http` calls VITE_API_BASE_URL. */
  readonly VITE_API_MODE?: 'mock' | 'http'
  /** Base URL of the real API, e.g. https://api.buhmol.com/v1. Required when VITE_API_MODE=http. */
  readonly VITE_API_BASE_URL?: string
  /** Simulated network latency for the mock backend, in ms. */
  readonly VITE_MOCK_LATENCY_MS?: string
  /** Share of mock requests that fail with a server error, from 0 to 1. */
  readonly VITE_MOCK_ERROR_RATE?: string
  /** Shows the /design-system route and the mock controls panel. */
  readonly VITE_ENABLE_DEV_TOOLS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
