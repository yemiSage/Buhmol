import { z } from 'zod'

/**
 * Typed, validated environment config. Read config from here, never from import.meta.env directly,
 * so a bad value fails at startup with a clear message instead of deep inside a screen.
 */
const schema = z
  .object({
    VITE_API_MODE: z.enum(['mock', 'http']).default('mock'),
    VITE_API_BASE_URL: z.string().trim().default(''),
    VITE_MOCK_LATENCY_MS: z.coerce.number().int().min(0).max(10_000).default(450),
    VITE_MOCK_ERROR_RATE: z.coerce.number().min(0).max(1).default(0),
    VITE_ENABLE_DEV_TOOLS: z
      .enum(['true', 'false'])
      .default('false')
      .transform((value) => value === 'true'),
  })
  .refine((env) => env.VITE_API_MODE === 'mock' || env.VITE_API_BASE_URL.length > 0, {
    message: 'VITE_API_BASE_URL is required when VITE_API_MODE=http',
    path: ['VITE_API_BASE_URL'],
  })

const parsed = schema.safeParse(import.meta.env)

if (!parsed.success) {
  throw new Error(`Invalid environment config:\n${z.prettifyError(parsed.error)}`)
}

export const env = {
  apiMode: parsed.data.VITE_API_MODE,
  apiBaseUrl: parsed.data.VITE_API_BASE_URL.replace(/\/$/, ''),
  mockLatencyMs: parsed.data.VITE_MOCK_LATENCY_MS,
  mockErrorRate: parsed.data.VITE_MOCK_ERROR_RATE,
  devToolsEnabled: parsed.data.VITE_ENABLE_DEV_TOOLS,
  isProduction: import.meta.env.PROD,
} as const
