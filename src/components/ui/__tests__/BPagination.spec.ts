import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BPagination from '../BPagination.vue'

const singlePage = { page: 1, pageSize: 10, totalItems: 4, totalPages: 1 }

describe('BPagination', () => {
  it('can show a single page with both navigation buttons disabled', async () => {
    const wrapper = mount(BPagination, { props: { meta: singlePage, alwaysShow: true } })
    expect(wrapper.text()).toContain('Showing 1–4 of 4')
    expect(wrapper.find('[aria-current="page"]').text()).toBe('1')
    for (const label of ['Previous page', 'Next page']) {
      const button = wrapper.find(`button[aria-label="${label}"]`)
      expect(button.attributes('disabled')).toBeDefined()
      await button.trigger('click')
    }
    expect(wrapper.emitted('change')).toBeUndefined()
  })

  it('keeps the existing compact single-page display by default', () => {
    const wrapper = mount(BPagination, { props: { meta: singlePage } })
    expect(wrapper.findAll('button')).toHaveLength(0)
  })

  it('navigates real pages and blocks interaction while loading', async () => {
    const wrapper = mount(BPagination, {
      props: { meta: { page: 2, pageSize: 10, totalItems: 25, totalPages: 3 } },
    })
    expect(wrapper.text()).toContain('Showing 11–20 of 25')
    await wrapper.find('button[aria-label="Next page"]').trigger('click')
    await wrapper.find('button[aria-label="Page 1"]').trigger('click')
    expect(wrapper.emitted('change')).toEqual([[3], [1]])
    await wrapper.setProps({ disabled: true })
    await wrapper.find('button[aria-label="Next page"]').trigger('click')
    expect(wrapper.emitted('change')).toHaveLength(2)
  })
})
