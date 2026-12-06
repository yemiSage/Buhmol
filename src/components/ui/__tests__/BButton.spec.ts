import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BButton from '@/components/ui/BButton.vue'

describe('BButton', () => {
  it('emits click normally', async () => {
    const wrapper = mount(BButton, { slots: { default: 'Save' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('ignores clicks and reports busy while loading', async () => {
    const wrapper = mount(BButton, { props: { loading: true }, slots: { default: 'Save' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
    expect(wrapper.attributes('aria-busy')).toBe('true')
    // The label stays in the DOM, so the button keeps its width and accessible name.
    expect(wrapper.text()).toContain('Save')
  })

  it('renders a link when given href', () => {
    const wrapper = mount(BButton, { props: { href: '/policy' }, slots: { default: 'Policy' } })
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('/policy')
    expect(wrapper.attributes('type')).toBeUndefined()
  })
})
