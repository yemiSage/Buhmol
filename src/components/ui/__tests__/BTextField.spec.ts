import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BTextField from '@/components/ui/BTextField.vue'

describe('BTextField', () => {
  it('links the label, hint and error to the input', () => {
    const wrapper = mount(BTextField, {
      props: { label: 'Work email', hint: 'We send receipts here', error: 'Enter a valid email' },
    })
    const input = wrapper.get('input')
    const label = wrapper.get('label')
    expect(label.attributes('for')).toBe(input.attributes('id'))
    expect(input.attributes('aria-invalid')).toBe('true')

    const describedBy = input.attributes('aria-describedby')!.split(' ')
    const texts = describedBy.map((id) => wrapper.find(`[id="${id}"]`).text())
    expect(texts.join(' ')).toContain('We send receipts here')
    expect(texts.join(' ')).toContain('Enter a valid email')
  })

  it('passes attributes like name and autocomplete to the input', () => {
    const wrapper = mount(BTextField, {
      props: { label: 'Email' },
      attrs: { name: 'email', autocomplete: 'email' },
    })
    expect(wrapper.get('input').attributes('name')).toBe('email')
    expect(wrapper.get('input').attributes('autocomplete')).toBe('email')
  })

  it('reveals a password on request', async () => {
    const wrapper = mount(BTextField, {
      props: { label: 'Password', type: 'password', modelValue: 'secret' },
    })
    expect(wrapper.get('input').attributes('type')).toBe('password')
    await wrapper.get('button[aria-label="Show password"]').trigger('click')
    expect(wrapper.get('input').attributes('type')).toBe('text')
  })
})
