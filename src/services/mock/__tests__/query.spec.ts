import { describe, expect, it } from 'vitest'

import { queryCollection } from '@/services/mock/query'

interface Item {
  id: number
  name: string
  city: string
  amount: number
}

const items: Item[] = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  name: `Item ${String(i + 1).padStart(2, '0')}`,
  city: i % 2 ? 'Lekki' : 'Ikeja',
  amount: (i * 37) % 100,
}))

const options = {
  searchFields: [(i: Item) => i.name, (i: Item) => i.city],
  filter: (i: Item, f: { city?: string }) => !f.city || i.city === f.city,
  sortAccessors: { name: (i: Item) => i.name, amount: (i: Item) => i.amount },
  defaultSort: { field: 'name', direction: 'asc' as const },
}

describe('queryCollection', () => {
  it('paginates with correct meta', () => {
    const page = queryCollection(items, { page: 3, pageSize: 10 }, options)
    expect(page.items.map((i) => i.id)).toEqual([21, 22, 23, 24, 25])
    expect(page.meta).toEqual({ page: 3, pageSize: 10, totalItems: 25, totalPages: 3 })
  })

  it('returns an empty page past the end', () => {
    const page = queryCollection(items, { page: 9, pageSize: 10 }, options)
    expect(page.items).toEqual([])
    expect(page.meta.totalItems).toBe(25)
  })

  it('searches case-insensitively across fields', () => {
    expect(queryCollection(items, { q: 'LEKKI' }, options).meta.totalItems).toBe(12)
    expect(queryCollection(items, { q: 'item 07' }, options).items.map((i) => i.id)).toEqual([7])
  })

  it('filters and sorts together', () => {
    const page = queryCollection(
      items,
      { filters: { city: 'Ikeja' }, sort: { field: 'amount', direction: 'desc' }, pageSize: 100 },
      options,
    )
    const amounts = page.items.map((i) => i.amount)
    expect(page.items.every((i) => i.city === 'Ikeja')).toBe(true)
    expect(amounts).toEqual([...amounts].sort((a, b) => b - a))
  })

  it('caps the page size', () => {
    expect(queryCollection(items, { pageSize: 5000 }, options).meta.pageSize).toBe(100)
  })
})
