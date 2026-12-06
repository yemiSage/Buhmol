<script setup lang="ts">
import { BIcon, BLozenge } from '@/components/ui'

/**
 * The booking steps (PRD 3.4 and 4.1), shown on an example booking that has reached screening.
 * A real ordered list, so screen readers get the steps and where the example is.
 */
type StepState = 'done' | 'current' | 'next'

const steps: { title: string; detail: string; state: StepState }[] = [
  { title: 'Pick a location', detail: 'Admiralty Way, Lekki', state: 'done' },
  { title: 'Choose dates and slots', detail: '8 to 14 February · 2 slots', state: 'done' },
  { title: 'Upload your ad', detail: 'kola-jollof-15s.mp4 · 15 seconds', state: 'done' },
  { title: 'Pay online', detail: '₦1,040,000 · paid by card', state: 'done' },
  { title: 'Screening', detail: 'Checked by AI, then approved', state: 'current' },
  { title: 'Go live', detail: 'From 8 February, about 1,440 plays a day', state: 'next' },
]

const stateLabel: Record<StepState, string> = {
  done: 'Done',
  current: 'In progress',
  next: 'Up next',
}
</script>

<template>
  <div class="mx-auto w-full max-w-md rounded-xl bg-surface p-5 shadow-overlay sm:p-6">
    <div class="flex items-center justify-between gap-3">
      <p class="text-heading-sm text-default">Booking BHM-24A7K2</p>
      <BLozenge appearance="inprogress">Awaiting review</BLozenge>
    </div>
    <ol class="mt-5" aria-label="Booking steps, shown on an example booking">
      <li
        v-for="(step, index) in steps"
        :key="step.title"
        class="relative flex gap-4 pb-5 last:pb-0"
      >
        <span
          v-if="index < steps.length - 1"
          aria-hidden="true"
          :class="[
            'absolute top-7 bottom-1 left-3 w-px -translate-x-1/2',
            step.state === 'done' ? 'bg-accent-green-bolder' : 'bg-(--ds-border)',
          ]"
        />
        <span
          aria-hidden="true"
          :class="[
            'relative grid size-6 shrink-0 place-items-center rounded-full',
            step.state === 'done' && 'bg-accent-green-bolder text-icon-inverse',
            step.state === 'current' &&
              'bg-accent-green-subtler ring-2 ring-(--ds-background-accent-green-bolder)',
            step.state === 'next' && 'border border-input bg-surface',
          ]"
        >
          <BIcon v-if="step.state === 'done'" name="success" variant="bold" :size="12" />
          <span
            v-else-if="step.state === 'current'"
            class="size-2 rounded-full bg-accent-green-bolder motion-safe:animate-pulse"
          />
        </span>
        <div class="min-w-0 flex-1">
          <p :class="['text-heading-xs', step.state === 'next' ? 'text-subtle' : 'text-default']">
            {{ step.title }}
            <span class="sr-only">({{ stateLabel[step.state] }})</span>
          </p>
          <p class="mt-0.5 truncate text-body-sm text-subtlest">{{ step.detail }}</p>
        </div>
      </li>
    </ol>
  </div>
</template>
