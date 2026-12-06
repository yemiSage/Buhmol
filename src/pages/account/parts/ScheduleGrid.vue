<script setup lang="ts">
import { computed, ref } from 'vue'

import { BEmptyState, BStatusLozenge } from '@/components/ui'
import { formatDateRange } from '@/lib/dates'
import type { IsoDate } from '@/types/domain'

import type { Schedule } from '../overview'

/**
 * The next 14 days as a grid: one row per booking, one column per day, a filled cell where the
 * booking is on screen. Live bookings are green, booked-but-not-started blue. Also a table, so
 * screen readers get the same rows and columns.
 */
const props = defineProps<{ schedule: Schedule; today: IsoDate }>()

const weekday = new Intl.DateTimeFormat('en-NG', { weekday: 'narrow', timeZone: 'UTC' })
const longDay = new Intl.DateTimeFormat('en-NG', {
  weekday: 'long',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})
const columns = computed(() =>
  props.schedule.days.map((day) => {
    const date = new Date(`${day}T00:00:00Z`)
    return {
      day,
      initial: weekday.format(date),
      number: date.getUTCDate(),
      label: longDay.format(date),
      today: day === props.today,
    }
  }),
)
const hovered = ref<string | null>(null)
</script>

<template>
  <BEmptyState
    v-if="!schedule.rows.length"
    icon="calendar"
    title="Nothing on screen in the next 14 days"
    description="Bookings show here from the day they start."
    size="compact"
    class="py-10"
  />
  <div v-else class="relative overflow-x-auto">
    <table class="w-full min-w-160 border-separate border-spacing-0 text-body">
      <caption class="sr-only">
        Bookings on screen over the next 14 days
      </caption>
      <thead>
        <tr>
          <th
            scope="col"
            class="sticky left-0 z-1 w-40 bg-surface sm:w-56 px-4 pt-3 pb-2 text-left text-body-sm font-medium text-subtle"
          >
            Booking
          </th>
          <th
            v-for="column in columns"
            :key="column.day"
            scope="col"
            :aria-label="column.label"
            class="px-0.5 pt-3 pb-2 text-center text-body-sm font-normal"
          >
            <span
              :class="[
                'mx-auto flex w-7 flex-col items-center rounded-md py-0.5',
                column.today ? 'bg-neutral-bold text-inverse' : 'text-subtlest',
              ]"
            >
              <span>{{ column.initial }}</span>
              <span class="font-medium tabular-nums" :class="!column.today && 'text-default'">
                {{ column.number }}
              </span>
            </span>
          </th>
          <th class="w-4" aria-hidden="true" />
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in schedule.rows"
          :key="row.booking.id"
          :class="hovered && hovered !== row.booking.id ? 'opacity-50' : ''"
          class="transition-opacity duration-150"
          @pointerenter="hovered = row.booking.id"
          @pointerleave="hovered = null"
        >
          <th
            scope="row"
            class="sticky left-0 z-1 max-w-40 border-t sm:max-w-56 border-default bg-surface px-4 py-2.5 text-left font-normal"
          >
            <span class="flex flex-col">
              <span class="truncate font-medium text-default">{{ row.booking.locationName }}</span>
              <span class="flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm text-subtlest">
                {{ row.booking.reference }} · {{ row.booking.slots }}
                {{ row.booking.slots === 1 ? 'slot' : 'slots' }}
                <BStatusLozenge :status="row.booking.status" />
              </span>
            </span>
          </th>
          <td
            v-for="(on, index) in row.days"
            :key="index"
            class="border-t border-default px-0.5 py-2.5"
            :title="
              on
                ? `${row.booking.locationName}, ${formatDateRange(row.booking.startDate, row.booking.endDate)}`
                : undefined
            "
          >
            <span
              :class="[
                'mx-auto block h-7 w-full max-w-7 rounded-md',
                on
                  ? row.booking.status === 'live'
                    ? 'bg-chart-live'
                    : 'bg-chart-progress'
                  : 'bg-chart-empty',
              ]"
            />
            <span class="sr-only">{{ on ? 'On screen' : 'Not booked' }}</span>
          </td>
          <td class="border-t border-default" aria-hidden="true" />
        </tr>
      </tbody>
    </table>
    <div class="flex items-center gap-4 px-4 pt-1 pb-3 text-body-sm text-subtle" aria-hidden="true">
      <span class="flex items-center gap-1.5">
        <span class="size-2.5 rounded-sm bg-chart-live" /> Live
      </span>
      <span class="flex items-center gap-1.5">
        <span class="size-2.5 rounded-sm bg-chart-progress" /> Booked, not started
      </span>
    </div>
  </div>
</template>
