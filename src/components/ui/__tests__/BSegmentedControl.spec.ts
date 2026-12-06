import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BSegmentedControl from '../BSegmentedControl.vue'

const options = [
  { value: 'day', label: '1 day' },
  { value: 'week', label: '1 week' },
  { value: 'month', label: '1 month' },
]

describe('BSegmentedControl', () => {
  it('is a named radio group, so screen readers announce the choice and its position', () => {
    const wrapper = mount(BSegmentedControl, {
      props: { options, label: 'Length of booking', modelValue: 'week' },
    })
    expect(wrapper.find('fieldset legend').text()).toBe('Length of booking')
    const radios = wrapper.findAll('input[type="radio"]')
    expect(radios).toHaveLength(3)
    expect(new Set(radios.map((radio) => radio.attributes('name'))).size).toBe(1)
    expect((radios[1]!.element as HTMLInputElement).checked).toBe(true)
  })

  it('updates the model when another option is picked', async () => {
    const wrapper = mount(BSegmentedControl, {
      props: {
        options,
        label: 'Length of booking',
        modelValue: 'week',
        'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }),
      },
    })
    await wrapper.findAll('input[type="radio"]')[2]!.setValue(true)
    expect(wrapper.props('modelValue')).toBe('month')
  })
})
