import {
  computed,
  onScopeDispose,
  ref,
  shallowRef,
  toValue,
  watch,
  type MaybeRefOrGetter,
} from 'vue'

import { ApiError, apiError, isApiError } from '@/lib/errors'

export type QueryStatus = 'idle' | 'loading' | 'success' | 'error'

interface UseQueryOptions<TParams> {
  /** Re-fetch whenever these params change. A null value pauses the query. */
  params?: MaybeRefOrGetter<TParams | null>
  /** Fetch on creation. Default true. */
  immediate?: boolean
  /** Keep showing the previous data while new params load (tables, pagination). Default true. */
  keepPreviousData?: boolean
}

/**
 * Loads server data for a screen and tracks its state. The one way screens read data:
 *
 *   const { data, status, error, refresh } = useQuery((p) => api.bookings.list(p), { params })
 *
 * - Exposes all four states so every screen can render loading, empty, error and success.
 * - Ignores stale responses when params change quickly (typing in a search box).
 * - Errors are always ApiError, so templates can branch on `error.code`.
 */
export function useQuery<TData, TParams = void>(
  fetcher: (params: TParams) => Promise<TData>,
  options: UseQueryOptions<TParams> = {},
) {
  const data = shallowRef<TData | null>(null)
  const error = shallowRef<ApiError | null>(null)
  const status = ref<QueryStatus>('idle')
  let requestId = 0
  let disposed = false

  async function run(): Promise<void> {
    const params = toValue(options.params) as TParams | null
    if (options.params !== undefined && params === null) return

    const id = ++requestId
    status.value = 'loading'
    error.value = null
    if (options.keepPreviousData === false) data.value = null

    try {
      const result = await fetcher(params as TParams)
      if (id !== requestId || disposed) return
      data.value = result
      status.value = 'success'
    } catch (caught) {
      if (id !== requestId || disposed) return
      error.value = isApiError(caught) ? caught : apiError('SERVER_ERROR', String(caught))
      status.value = 'error'
    }
  }

  if (options.params !== undefined) {
    watch(() => JSON.stringify(toValue(options.params)), run, {
      immediate: options.immediate !== false,
    })
  } else if (options.immediate !== false) {
    void run()
  }

  onScopeDispose(() => {
    disposed = true
  })

  return {
    data,
    error,
    status,
    isLoading: computed(() => status.value === 'loading'),
    /** Loading with nothing to show yet: render skeletons. */
    isInitialLoading: computed(() => status.value === 'loading' && data.value === null),
    refresh: run,
  }
}
