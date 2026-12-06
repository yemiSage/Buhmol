import { apiError } from '@/lib/errors'

import { getMockControls, setMockControls } from './controls'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Wraps every mock handler so it behaves like a network call:
 *   - waits a realistic, slightly varied time
 *   - fails when the dev panel forces an error, or at the configured random error rate
 *   - returns a deep copy, so screens can never mutate the mock database by accident
 */
export async function simulate<T>(handler: () => T): Promise<T> {
  const { latencyMs, errorRate, failNext } = getMockControls()
  const jitter = latencyMs * (0.6 + Math.random() * 0.8)
  await sleep(Math.round(jitter))

  if (failNext) {
    setMockControls({ failNext: null })
    throw apiError(failNext, `Simulated ${failNext} from the mock controls panel.`)
  }
  if (errorRate > 0 && Math.random() < errorRate) {
    throw apiError('SERVER_ERROR', 'Simulated random server error.')
  }

  return structuredClone(handler())
}
