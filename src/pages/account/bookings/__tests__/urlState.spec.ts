import { describe, expect, it } from 'vitest'

import { readBookingsUrl, writeBookingsUrl } from '../urlState'

describe('My bookings URL state', () => {
  it('reads known values and ignores the rest', () => {
    expect(
      readBookingsUrl({ q: 'lekki', status: 'live', page: '3', sort: 'total.asc', location: 'x' }),
    ).toEqual({
      q: 'lekki',
      group: 'live',
      locationId: 'x',
      page: 3,
      sort: { field: 'total', direction: 'asc' },
    })
    expect(readBookingsUrl({ status: 'nope', page: '-2', sort: 'hack.up' })).toMatchObject({
      group: 'all',
      page: 1,
      sort: undefined,
    })
  })

  it('writes only what differs from the defaults', () => {
    expect(
      writeBookingsUrl(
        {
          q: '',
          group: 'all',
          locationId: '',
          page: 1,
          sort: { field: 'createdAt', direction: 'desc' },
        },
        'createdAt.desc',
      ),
    ).toEqual({})
  })
})
