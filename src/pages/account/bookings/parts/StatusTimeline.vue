<script setup lang="ts">
import { computed } from 'vue'

import { BOOKING_STATUS } from '@/lib/booking-status'
import { formatDateTime } from '@/lib/dates'
import type { Booking, Id } from '@/types/domain'

import AccountPanel from '../../parts/AccountPanel.vue'
import { actorName } from '../format'

/** Every status the booking has been through, oldest first, so it reads as a story. */
const props = defineProps<{ booking: Booking; viewerId: Id | undefined }>()

const events = computed(() =>
  props.booking.history.map((event, index, all) => ({
    key: `${event.status}-${event.at}`,
    label: BOOKING_STATUS[event.status].label,
    description: BOOKING_STATUS[event.status].description,
    at: formatDateTime(event.at),
    datetime: event.at,
    by: actorName(event, props.booking, props.viewerId),
    note: event.note,
    isLatest: index === all.length - 1,
  })),
)
</script>

<template>
  <AccountPanel id="booking-history" title="Status history" icon="clock">
    <ol class="flex flex-col p-4">
      <li v-for="event in events" :key="event.key" class="relative flex gap-3 pb-5 last:pb-0">
        <span
          v-if="!event.isLatest"
          aria-hidden="true"
          class="absolute top-4 bottom-0 left-[5px] w-px bg-(--ds-border)"
        />
        <span
          aria-hidden="true"
          :class="[
            'relative mt-1.5 size-[11px] shrink-0 rounded-full border-2',
            event.isLatest ? 'border-brand bg-brand-bold' : 'border-bold bg-surface',
          ]"
        />
        <div class="flex min-w-0 flex-col gap-0.5">
          <p class="text-body font-medium text-default">
            {{ event.label }}
            <span v-if="event.isLatest" class="sr-only">(current)</span>
          </p>
          <p class="text-body-sm text-subtle">{{ event.description }}</p>
          <p class="text-body-sm text-subtlest">
            <time :datetime="event.datetime">{{ event.at }}</time> · {{ event.by }}
          </p>
          <p v-if="event.note" class="mt-1 text-body-sm text-default">{{ event.note }}</p>
        </div>
      </li>
    </ol>
  </AccountPanel>
</template>
