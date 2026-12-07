import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import BDateRangePicker from '../BDateRangePicker.vue'

function picker() {
  return mount(BDateRangePicker, {
    props: {
      start: '2026-12-08',
      end: '2026-12-14',
      minDate: '2026-12-07',
      maxStartDate: '2027-12-07',
      maxDays: 120,
    },
    global: {
      stubs: {
        BModal: {
          props: ['open'],
          template: '<div v-if="open" role="dialog"><slot /><slot name="footer" /></div>',
        },
      },
    },
  })
}
async function show(wrapper: ReturnType<typeof picker>) {
  await wrapper.get('button[aria-haspopup="dialog"]').trigger('click')
}
function day(wrapper: ReturnType<typeof picker>, date: string) {
  return wrapper.get(`button[data-date="${date}"][data-current-month="true"]`)
}

describe('BDateRangePicker', () => {
  it('stages a cross-year range and only changes the booking when Apply is selected', async () => {
    const wrapper = picker()
    await show(wrapper)
    await day(wrapper, '2026-12-30').trigger('click')
    await day(wrapper, '2027-01-05').trigger('click')
    expect(wrapper.emitted('update:start')).toBeUndefined()
    expect(wrapper.emitted('update:end')).toBeUndefined()
    await wrapper
      .findAll('button')
      .find((button) => button.text() === 'Apply')!
      .trigger('click')
    expect(wrapper.emitted('update:start')).toEqual([['2026-12-30']])
    expect(wrapper.emitted('update:end')).toEqual([['2027-01-05']])
  })
  it('cancels manual edits without changing the saved dates', async () => {
    const wrapper = picker()
    await show(wrapper)
    await wrapper.findAll('input[type=date]')[0]!.setValue('2026-12-20')
    await wrapper.findAll('input[type=date]')[1]!.setValue('2026-12-25')
    await wrapper
      .findAll('button')
      .find((button) => button.text() === 'Cancel')!
      .trigger('click')
    expect(wrapper.emitted('update:start')).toBeUndefined()
    await show(wrapper)
    expect((wrapper.findAll('input[type=date]')[0]!.element as HTMLInputElement).value).toBe(
      '2026-12-08',
    )
  })
  it('disables Apply for incomplete and overlong ranges and supports keyboard movement between months', async () => {
    const wrapper = picker()
    await show(wrapper)
    await day(wrapper, '2026-12-31').trigger('click')
    const apply = () => wrapper.findAll('button').find((button) => button.text() === 'Apply')!
    expect(apply().attributes('disabled')).toBeDefined()
    await day(wrapper, '2026-12-31').trigger('keydown', { key: 'ArrowRight' })
    expect(day(wrapper, '2027-01-01').attributes('tabindex')).toBe('0')
    await day(wrapper, '2027-01-01').trigger('click')
    expect(apply().attributes('disabled')).toBeUndefined()
    await wrapper.findAll('input[type=date]')[1]!.setValue('2027-05-01')
    expect(apply().attributes('disabled')).toBeDefined()
  })
  it('offers future booking shortcuts and prevents selecting past dates', async () => {
    const wrapper = picker()
    await show(wrapper)
    expect(day(wrapper, '2026-12-06').attributes('disabled')).toBeDefined()
    await wrapper
      .findAll('button')
      .find((button) => button.text() === '1 month')!
      .trigger('click')
    await wrapper
      .findAll('button')
      .find((button) => button.text() === 'Apply')!
      .trigger('click')
    expect(wrapper.emitted('update:end')).toEqual([['2027-01-06']])
  })
})
