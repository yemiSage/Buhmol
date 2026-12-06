<script setup lang="ts">
import { BIcon, BLozenge } from '@/components/ui'

/**
 * A still picture of the booking screen, built from the same tokens as the product so it stays
 * true to it. Not interactive: it's announced as one image with a description.
 *
 * Example data: February 2027 starts on a Monday. 8 to 14 February is one week, 2 slots at the
 * proposed weekly rate of ₦520,000 per slot (PRD 4.2) = ₦1,040,000.
 */
const days = Array.from({ length: 28 }, (_, index) => {
  const day = index + 1
  return {
    day,
    full: day === 3 || day === 4 || day === 18,
    start: day === 8,
    end: day === 14,
    inRange: day > 8 && day < 14,
  }
})
const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const slotOptions = [1, 2, 4, 8]
</script>

<template>
  <div
    role="img"
    aria-label="Preview of the booking screen: Admiralty Way, Lekki, with 8 to 14 February selected, 2 slots, and a total of ₦1,040,000."
    class="relative mx-auto w-full max-w-md"
  >
    <div aria-hidden="true" class="overflow-hidden rounded-xl bg-surface shadow-overlay">
      <div class="flex items-start justify-between gap-3 border-b border-default px-5 py-4">
        <div>
          <p class="text-heading-sm text-default">Admiralty Way, Lekki</p>
          <p class="mt-0.5 text-body-sm text-subtlest">12m × 4m · Landscape · 24 hours</p>
        </div>
        <BLozenge appearance="success">Active</BLozenge>
      </div>

      <div class="px-5 py-4">
        <div class="flex items-center justify-between">
          <p class="text-heading-xs text-default">Choose your dates</p>
          <p class="text-body-sm text-subtle">February 2027</p>
        </div>
        <div class="mt-3 grid grid-cols-7 gap-y-1 text-center text-body-sm">
          <span v-for="(weekday, index) in weekdays" :key="index" class="pb-1 text-subtlest">
            {{ weekday }}
          </span>
          <span
            v-for="day in days"
            :key="day.day"
            :class="[
              'mx-auto grid h-8 w-full place-items-center tabular-nums',
              day.full && 'text-disabled line-through',
              (day.start || day.end) &&
                'rounded-md bg-accent-green-bolder font-semibold text-inverse',
              day.inRange && 'bg-accent-green-subtler text-default',
              !day.full && !day.start && !day.end && !day.inRange && 'text-default',
            ]"
          >
            {{ day.day }}
          </span>
        </div>

        <p class="mt-4 text-heading-xs text-default">Slots per loop</p>
        <div class="mt-2 grid grid-cols-4 gap-1 rounded-lg bg-neutral p-1">
          <span
            v-for="count in slotOptions"
            :key="count"
            :class="[
              'grid h-8 place-items-center rounded-md text-body font-medium',
              count === 2 ? 'bg-surface text-default shadow-raised' : 'text-subtle',
            ]"
          >
            {{ count }}
          </span>
        </div>
      </div>

      <div
        class="flex items-center justify-between gap-4 border-t border-default bg-surface-sunken px-5 py-4"
      >
        <div>
          <p class="text-body-sm text-subtlest">7 days · 2 slots</p>
          <p class="text-metric-sm text-default tabular-nums">₦1,040,000</p>
        </div>
        <span
          class="inline-flex h-10 items-center rounded-md bg-neutral-bold px-4 text-body font-medium text-inverse"
        >
          Continue
        </span>
      </div>
    </div>

    <div
      aria-hidden="true"
      class="absolute -bottom-5 -left-3 flex items-center gap-2 rounded-lg bg-surface px-3 py-2 text-body-sm text-default shadow-overlay sm:-left-8"
    >
      <BIcon name="clock" :size="16" class="text-icon-accent-green" />
      Your slots are held for <span class="font-semibold tabular-nums">14:52</span>
    </div>
  </div>
</template>
