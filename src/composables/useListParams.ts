import { computed, reactive, ref, watch, type Ref } from 'vue'

import { refDebounced } from '@/composables/useDebounced'

import type { ListParams, SortDirection, SortParam } from '@/types/api'

interface Options<TFilters, TSort extends string> {
  pageSize?: number
  defaultSort?: { field: TSort; direction: SortDirection }
  initialFilters?: TFilters
  /** Starting values, e.g. read from the URL so Back returns to the same filtered page. */
  initialSearch?: string
  initialPage?: number
  initialSort?: { field: TSort; direction: SortDirection }
  /** Debounce for the search box, ms. */
  searchDelay?: number
}

/**
 * State for a searchable, filterable, sortable, paginated list. Pair it with useQuery:
 *
 *   const list = useListParams<BookingFilters, BookingSortField>({ defaultSort: { field: 'createdAt', direction: 'desc' } })
 *   const query = useQuery((p) => api.bookings.list(p), { params: list.params })
 *
 * Changing the search, a filter or the sort goes back to page 1, so people never land on an empty
 * page 7 of a shorter list.
 */
export function useListParams<TFilters extends object, TSort extends string = string>(
  options: Options<TFilters, TSort> = {},
) {
  const search = ref(options.initialSearch ?? '')
  const debouncedSearch = refDebounced(search, options.searchDelay ?? 300)
  const page = ref(options.initialPage ?? 1)
  const pageSize = ref(options.pageSize ?? 10)
  const sort = ref(options.initialSort ?? options.defaultSort) as Ref<SortParam<TSort> | undefined>
  const filters = reactive({ ...options.initialFilters }) as TFilters

  watch([debouncedSearch, () => JSON.stringify(filters), sort], () => {
    page.value = 1
  })

  /** Click a column header: sort ascending, then descending, then back to the default. */
  function toggleSort(field: TSort) {
    if (sort.value?.field !== field) sort.value = { field, direction: 'asc' }
    else if (sort.value.direction === 'asc') sort.value = { field, direction: 'desc' }
    else sort.value = options.defaultSort
  }

  const params = computed<ListParams<TFilters, TSort>>(() => ({
    q: debouncedSearch.value.trim() || undefined,
    page: page.value,
    pageSize: pageSize.value,
    sort: sort.value,
    filters: { ...filters },
  }))

  const hasActiveQuery = computed(
    () =>
      debouncedSearch.value.trim() !== '' ||
      Object.values(filters).some((value) =>
        Array.isArray(value) ? value.length > 0 : value != null && value !== '',
      ),
  )

  function clear() {
    search.value = ''
    Object.assign(filters, options.initialFilters ?? {})
    for (const key of Object.keys(filters) as (keyof TFilters)[]) {
      if (!options.initialFilters || !(key in options.initialFilters)) delete filters[key]
    }
  }

  return { search, page, pageSize, sort, filters, params, hasActiveQuery, toggleSort, clear }
}
