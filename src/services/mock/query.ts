import type { ListParams, Paginated } from '@/types/api'

export const DEFAULT_PAGE_SIZE = 10
export const MAX_PAGE_SIZE = 100

interface CollectionOptions<T, TFilters> {
  /** Fields matched by `q`, case-insensitive, partial match. */
  searchFields: ((item: T) => string | null | undefined)[]
  /** Returns false to drop an item. Receives the full filter object. */
  filter?: (item: T, filters: TFilters) => boolean
  /** Value to sort by, per sortable field. */
  sortAccessors: Record<string, (item: T) => string | number>
  defaultSort: { field: string; direction: 'asc' | 'desc' }
}

/**
 * Search, filter, sort and paginate an array the way the real API does on the server.
 * Pages past the end return an empty `items` array with correct meta, as the API will.
 */
export function queryCollection<T, TFilters>(
  items: T[],
  params: ListParams<TFilters> = {},
  options: CollectionOptions<T, TFilters>,
): Paginated<T> {
  let result = items

  const q = params.q?.trim().toLowerCase()
  if (q) {
    result = result.filter((item) =>
      options.searchFields.some((field) => field(item)?.toLowerCase().includes(q)),
    )
  }

  if (params.filters && options.filter) {
    const filters = params.filters
    result = result.filter((item) => options.filter!(item, filters))
  }

  const sort = params.sort ?? options.defaultSort
  const accessor =
    options.sortAccessors[sort.field] ?? options.sortAccessors[options.defaultSort.field]
  if (accessor) {
    const factor = sort.direction === 'asc' ? 1 : -1
    result = [...result].sort((a, b) => {
      const left = accessor(a)
      const right = accessor(b)
      if (left < right) return -1 * factor
      if (left > right) return 1 * factor
      return 0
    })
  }

  const pageSize = Math.min(Math.max(params.pageSize ?? DEFAULT_PAGE_SIZE, 1), MAX_PAGE_SIZE)
  const totalItems = result.length
  const totalPages = Math.max(Math.ceil(totalItems / pageSize), 1)
  const page = Math.max(params.page ?? 1, 1)
  const start = (page - 1) * pageSize

  return {
    items: result.slice(start, start + pageSize),
    meta: { page, pageSize, totalItems, totalPages },
  }
}
