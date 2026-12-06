import { computed, ref, shallowRef } from 'vue'

import { ApiError, apiError, isApiError } from '@/lib/errors'

/**
 * Runs a write (create, update, cancel) and tracks its state for buttons and forms.
 *
 *   const cancel = useMutation((id: string) => api.bookings.cancel(id, reason.value))
 *   await cancel.run(booking.id)   // returns the result, or undefined on failure
 *
 * Failures never throw out of `run`: read `error`, or pass `onError`. This keeps screens from
 * needing try/catch around every button.
 */
export function useMutation<TArgs extends unknown[], TResult>(
  action: (...args: TArgs) => Promise<TResult>,
  options: { onSuccess?: (result: TResult) => void; onError?: (error: ApiError) => void } = {},
) {
  const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
  const error = shallowRef<ApiError | null>(null)

  async function run(...args: TArgs): Promise<TResult | undefined> {
    if (status.value === 'pending') return undefined
    status.value = 'pending'
    error.value = null
    try {
      const result = await action(...args)
      status.value = 'success'
      options.onSuccess?.(result)
      return result
    } catch (caught) {
      error.value = isApiError(caught) ? caught : apiError('SERVER_ERROR', String(caught))
      status.value = 'error'
      options.onError?.(error.value)
      return undefined
    }
  }

  return {
    run,
    status,
    error,
    isPending: computed(() => status.value === 'pending'),
    reset: () => {
      status.value = 'idle'
      error.value = null
    },
  }
}
