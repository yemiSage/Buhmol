<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef } from 'vue'
import { addDays, daysInclusive, formatDateRange, todayInLagos } from '@/lib/dates'
import {
  calendarCells,
  calendarMonth,
  monthStart,
  shiftCalendarMonth,
  validBookingRange,
  validCalendarDate,
} from '@/lib/date-range'
import BButton from './BButton.vue'
import BIcon from './BIcon.vue'
import BIconButton from './BIconButton.vue'
import BModal from './BModal.vue'

const props = withDefaults(
  defineProps<{ minDate?: string; maxStartDate?: string; maxDays?: number; label?: string }>(),
  { maxDays: 120, label: 'Campaign dates' },
)
const start = defineModel<string>('start', { required: true })
const end = defineModel<string>('end', { required: true })
const open = ref(false)
const pendingStart = ref('')
const pendingEnd = ref('')
const hover = ref('')
const selectingEnd = ref(false)
const focused = ref('')
const preset = ref('custom')
const uid = useId()
const calendars = useTemplateRef<HTMLElement>('calendars')
const today = computed(() => todayInLagos())
const minimum = computed(() => props.minDate ?? today.value)
const latestStart = computed(() => props.maxStartDate ?? addDays(minimum.value, 365))
const latestEnd = computed(() => addDays(latestStart.value, props.maxDays - 1))
const firstMonth = computed(() => calendarMonth(minimum.value))
const lastMonth = computed(() => Math.max(firstMonth.value, calendarMonth(latestEnd.value) - 1))
const anchor = ref(firstMonth.value)
const months = computed(() => [anchor.value, anchor.value + 1])
const years = computed(() =>
  Array.from(
    { length: Number(latestEnd.value.slice(0, 4)) - Number(minimum.value.slice(0, 4)) + 1 },
    (_, index) => Number(minimum.value.slice(0, 4)) + index,
  ),
)
const monthNames = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2024, index, 1)),
  ),
)
const weekdayNames = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const longDate = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})
const fullLabel = (date: string) => longDate.format(new Date(`${date}T00:00:00Z`))
const valid = computed(() =>
  validBookingRange(
    pendingStart.value,
    pendingEnd.value,
    minimum.value,
    latestStart.value,
    props.maxDays,
  ),
)
const stagedDays = computed(() =>
  valid.value ? daysInclusive(pendingStart.value, pendingEnd.value) : 0,
)
const triggerText = computed(() =>
  validCalendarDate(start.value) && validCalendarDate(end.value) && end.value >= start.value
    ? formatDateRange(start.value, end.value)
    : 'Choose a date range',
)
const rangeEnd = computed(
  () => pendingEnd.value || (hover.value >= pendingStart.value ? hover.value : ''),
)
function clampMonth(index: number) {
  anchor.value = Math.min(lastMonth.value, Math.max(firstMonth.value, index))
  if (
    !validCalendarDate(focused.value) ||
    calendarMonth(focused.value) < anchor.value ||
    calendarMonth(focused.value) > anchor.value + 1
  ) {
    const first = monthStart(anchor.value)
    focused.value = first < minimum.value ? minimum.value : first
  }
}
function custom() {
  preset.value = 'custom'
  selectingEnd.value = false
  hover.value = ''
}
function show() {
  pendingStart.value = start.value
  pendingEnd.value = end.value
  selectingEnd.value = false
  hover.value = ''
  preset.value = 'custom'
  focused.value = validCalendarDate(start.value) ? start.value : minimum.value
  clampMonth(calendarMonth(focused.value))
  open.value = true
}
function apply() {
  if (!valid.value) return
  start.value = pendingStart.value
  end.value = pendingEnd.value
  open.value = false
}
function unavailable(date: string) {
  if (date < minimum.value) return true
  return selectingEnd.value && validCalendarDate(pendingStart.value)
    ? date > addDays(pendingStart.value, props.maxDays - 1)
    : date > latestStart.value
}
function choose(date: string) {
  if (unavailable(date)) return
  preset.value = 'custom'
  focused.value = date
  if (!selectingEnd.value || date < pendingStart.value) {
    pendingStart.value = date
    pendingEnd.value = ''
    selectingEnd.value = true
  } else {
    pendingEnd.value = date
    selectingEnd.value = false
  }
  hover.value = ''
}
function quick(days: number) {
  const base =
    validCalendarDate(pendingStart.value) &&
    pendingStart.value >= minimum.value &&
    pendingStart.value <= latestStart.value
      ? pendingStart.value
      : minimum.value
  pendingStart.value = base
  pendingEnd.value = addDays(base, days - 1)
  selectingEnd.value = false
  hover.value = ''
  preset.value = String(days)
  focused.value = base
  clampMonth(calendarMonth(base))
}
function setMonth(panel: number, event: Event) {
  const month = Number((event.target as HTMLSelectElement).value)
  clampMonth(Math.floor(months.value[panel]! / 12) * 12 + month - panel)
}
function setYear(panel: number, event: Event) {
  clampMonth(
    Number((event.target as HTMLSelectElement).value) * 12 + (months.value[panel]! % 12) - panel,
  )
}
function manual(which: 'start' | 'end') {
  preset.value = 'custom'
  selectingEnd.value = false
  hover.value = ''
  const date = which === 'start' ? pendingStart.value : pendingEnd.value
  if (validCalendarDate(date)) {
    focused.value = date
    const month = calendarMonth(date)
    if (month < anchor.value || month > anchor.value + 1)
      clampMonth(month - (which === 'end' ? 1 : 0))
  }
}
function inside(date: string, index: number) {
  return calendarMonth(date) === index
}
function inRange(date: string) {
  return (
    !!pendingStart.value && !!rangeEnd.value && date > pendingStart.value && date < rangeEnd.value
  )
}
function endpoint(date: string) {
  return date === pendingStart.value || date === pendingEnd.value
}
async function keydown(event: KeyboardEvent, date: string) {
  const weekday = (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7
  const target =
    event.key === 'ArrowRight'
      ? addDays(date, 1)
      : event.key === 'ArrowLeft'
        ? addDays(date, -1)
        : event.key === 'ArrowDown'
          ? addDays(date, 7)
          : event.key === 'ArrowUp'
            ? addDays(date, -7)
            : event.key === 'Home'
              ? addDays(date, -weekday)
              : event.key === 'End'
                ? addDays(date, 6 - weekday)
                : event.key === 'PageDown'
                  ? shiftCalendarMonth(date, 1)
                  : event.key === 'PageUp'
                    ? shiftCalendarMonth(date, -1)
                    : null
  if (!target) return
  event.preventDefault()
  if (unavailable(target)) return
  focused.value = target
  const month = calendarMonth(target)
  if (month < anchor.value || month > anchor.value + 1) clampMonth(month - (target > date ? 1 : 0))
  await nextTick()
  calendars.value
    ?.querySelector<HTMLButtonElement>(`button[data-date="${target}"][data-current-month="true"]`)
    ?.focus()
}
</script>

<template>
  <div>
    <p :id="`${uid}-label`" class="mb-2 text-body font-medium">{{ label }}</p>
    <button
      type="button"
      class="flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border border-input bg-input px-4 py-3 text-left text-body focus-visible:outline-2"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-labelledby="`${uid}-label ${uid}-value`"
      @click="show"
    >
      <span class="flex items-center gap-3"
        ><BIcon name="calendar" :size="20" class="text-icon-subtle" /><span :id="`${uid}-value`">{{
          triggerText
        }}</span></span
      ><BIcon name="chevronDown" :size="16" class="shrink-0 text-icon-subtle" />
    </button>
    <p class="mt-2 text-body-sm text-subtlest">Select up to {{ maxDays }} days per booking.</p>
    <BModal v-model:open="open" title="Choose campaign dates" size="lg">
      <div class="range-picker-body">
        <nav aria-label="Date range presets" class="range-presets">
          <button
            v-for="option in [
              { value: '1', label: '1 day' },
              { value: '7', label: '1 week' },
              { value: '30', label: '1 month' },
              { value: 'custom', label: 'Custom range' },
            ]"
            :key="option.value"
            type="button"
            :aria-pressed="preset === option.value"
            :class="[
              'rounded-md px-3 py-2.5 text-left text-body-sm font-medium whitespace-nowrap',
              preset === option.value
                ? 'bg-selected text-selected'
                : 'text-subtle hover:bg-neutral-subtle-hovered',
            ]"
            @click="option.value === 'custom' ? custom() : quick(Number(option.value))"
          >
            {{ option.label }}
          </button>
        </nav>
        <div ref="calendars" class="range-calendars">
          <section
            v-for="(month, panel) in months"
            :key="panel"
            class="min-w-0"
            :aria-label="`${monthNames[month % 12]} ${Math.floor(month / 12)} calendar`"
          >
            <div class="mb-3 flex items-center justify-between gap-2">
              <div class="flex min-w-0 items-center gap-1">
                <select
                  :aria-label="`${panel === 0 ? 'First' : 'Second'} calendar month`"
                  :value="month % 12"
                  class="max-w-28 cursor-pointer rounded-md bg-transparent py-2 pr-1 text-body font-semibold"
                  @change="setMonth(panel, $event)"
                >
                  <option v-for="(name, index) in monthNames" :key="name" :value="index">
                    {{ name }}
                  </option></select
                ><select
                  :aria-label="`${panel === 0 ? 'First' : 'Second'} calendar year`"
                  :value="Math.floor(month / 12)"
                  class="cursor-pointer rounded-md bg-transparent py-2 text-body font-semibold"
                  @change="setYear(panel, $event)"
                >
                  <option v-for="year in years" :key="year" :value="year">{{ year }}</option>
                </select>
              </div>
              <div class="flex shrink-0 gap-0.5">
                <BIconButton
                  icon="chevronLeft"
                  :label="`Previous month, ${panel === 0 ? 'first' : 'second'} calendar`"
                  size="sm"
                  :disabled="anchor <= firstMonth"
                  @click="clampMonth(anchor - 1)"
                /><BIconButton
                  icon="chevronRight"
                  :label="`Next month, ${panel === 0 ? 'first' : 'second'} calendar`"
                  size="sm"
                  :disabled="anchor >= lastMonth"
                  @click="clampMonth(anchor + 1)"
                />
              </div>
            </div>
            <table
              class="range-month-table"
              role="grid"
              :aria-label="`${monthNames[month % 12]} ${Math.floor(month / 12)}`"
              @pointerleave="hover = ''"
            >
              <thead>
                <tr>
                  <th
                    v-for="day in weekdayNames"
                    :key="day"
                    scope="col"
                    class="pb-3 text-center text-body-sm font-normal text-subtlest"
                  >
                    {{ day }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="week in 6" :key="week">
                  <td
                    v-for="date in calendarCells(month).slice((week - 1) * 7, week * 7)"
                    :key="date"
                    :aria-selected="date === pendingStart || date === pendingEnd || inRange(date)"
                    :class="[
                      'calendar-cell',
                      inside(date, month) && inRange(date) && 'range-middle',
                      inside(date, month) &&
                        date === pendingStart &&
                        rangeEnd &&
                        rangeEnd !== date &&
                        'range-start',
                      inside(date, month) &&
                        date === pendingEnd &&
                        pendingEnd !== pendingStart &&
                        'range-end',
                    ]"
                  >
                    <button
                      type="button"
                      :data-date="date"
                      :data-current-month="inside(date, month)"
                      :disabled="unavailable(date)"
                      :tabindex="focused === date && inside(date, month) ? 0 : -1"
                      :aria-label="fullLabel(date)"
                      :aria-current="date === today ? 'date' : undefined"
                      :class="[
                        'calendar-day',
                        endpoint(date) && inside(date, month)
                          ? 'day-endpoint'
                          : date === today
                            ? 'day-today'
                            : '',
                        !inside(date, month) && 'day-outside',
                      ]"
                      @click="choose(date)"
                      @pointerenter="selectingEnd && !unavailable(date) && (hover = date)"
                      @focus="focused = date"
                      @keydown="keydown($event, date)"
                    >
                      {{ Number(date.slice(8, 10)) }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>
      </div>
      <template #footer
        ><div class="w-full border-t border-default pt-4">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div class="grid min-w-0 flex-1 grid-cols-2 gap-3 sm:max-w-sm">
              <label class="grid min-w-0 gap-2 text-body-sm text-subtle"
                >Start date<input
                  v-model="pendingStart"
                  type="date"
                  :min="minimum"
                  :max="latestStart"
                  class="min-w-0 rounded-md border border-input bg-surface p-2 text-body text-default"
                  @input="manual('start')" /></label
              ><label class="grid min-w-0 gap-2 text-body-sm text-subtle"
                >End date<input
                  v-model="pendingEnd"
                  type="date"
                  :min="pendingStart || minimum"
                  :max="
                    validCalendarDate(pendingStart) ? addDays(pendingStart, maxDays - 1) : latestEnd
                  "
                  class="min-w-0 rounded-md border border-input bg-surface p-2 text-body text-default"
                  @input="manual('end')"
              /></label>
            </div>
            <div class="flex shrink-0 justify-end gap-3">
              <BButton @click="open = false">Cancel</BButton
              ><BButton appearance="primary" :disabled="!valid" @click="apply">Apply</BButton>
            </div>
          </div>
          <p role="status" class="mt-3 text-body-sm text-subtle">
            {{
              valid
                ? `${stagedDays} ${stagedDays === 1 ? 'day' : 'days'} selected`
                : selectingEnd
                  ? 'Select an end date.'
                  : `Choose a valid range of up to ${maxDays} days, starting within the next 12 months.`
            }}
          </p>
        </div></template
      >
    </BModal>
  </div>
</template>

<style scoped>
.range-picker-body {
  display: grid;
  gap: 20px;
  padding-block: 8px;
}
.range-presets {
  display: flex;
  gap: 4px;
  overflow-x: auto;
}
.range-calendars {
  display: grid;
  gap: 24px;
}
.range-month-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0 4px;
}
.calendar-cell {
  height: 36px;
  padding: 0;
  text-align: center;
}
.calendar-day {
  display: grid;
  width: 100%;
  height: 36px;
  place-items: center;
  border-radius: 6px;
  color: var(--ds-text);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.calendar-day:hover:not(:disabled) {
  background: var(--ds-background-selected-hovered);
}
.calendar-day:focus-visible {
  position: relative;
  z-index: 1;
  outline: 2px solid var(--ds-border-focused);
  outline-offset: -2px;
}
.calendar-day:disabled {
  color: var(--ds-text-disabled);
  cursor: not-allowed;
}
.day-outside {
  color: var(--ds-text-subtlest);
}
.range-middle,
.range-start,
.range-end {
  background: var(--ds-background-selected);
}
.range-start {
  border-radius: 6px 0 0 6px;
}
.range-end {
  border-radius: 0 6px 6px 0;
}
.calendar-day.day-endpoint,
.calendar-day.day-endpoint:hover {
  background: var(--ds-background-brand-bold);
  color: var(--ds-text-inverse);
  font-weight: 600;
}
.day-today {
  box-shadow: inset 0 0 0 1px var(--ds-border-selected);
  color: var(--ds-text-selected);
}
@media (min-width: 48rem) {
  .range-picker-body {
    grid-template-columns: 120px minmax(0, 1fr);
    gap: 20px;
  }
  .range-presets {
    flex-direction: column;
    border-right: 1px solid var(--ds-border);
    padding-right: 12px;
  }
  .range-calendars {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
  }
}
</style>
