<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { BEmptyState, BIcon } from '@/components/ui'
import { formatDateRange } from '@/lib/dates'
import { formatNaira } from '@/lib/money'

import type { AttentionItem } from '../overview'

/**
 * What only the customer can move forward. Payment holds count down live, because a hold that
 * lapses releases the slots to someone else (PRD 4.2).
 */
const props = defineProps<{ items: AttentionItem[] }>()

const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => (timer = setInterval(() => (now.value = Date.now()), 15_000)))
onBeforeUnmount(() => clearInterval(timer))

function minutesLeft(iso: string | null) {
  if (!iso) return 0
  return Math.max(0, Math.ceil((Date.parse(iso) - now.value) / 60_000))
}

const rows = computed(() =>
  props.items.map(({ kind, booking }) => {
    if (kind === 'payment') {
      const minutes = minutesLeft(booking.holdExpiresAt)
      return {
        id: booking.id,
        icon: 'clock' as const,
        tone: 'warm' as const,
        title: `Pay ${formatNaira(booking.total)} to keep your slots`,
        detail: `${booking.locationName} · ${formatDateRange(booking.startDate, booking.endDate)}`,
        status: minutes > 0 ? `Hold ends in ${minutes} min` : 'Hold has ended',
      }
    }
    return {
      id: booking.id,
      icon: 'image' as const,
      tone: 'danger' as const,
      title: 'Upload a new ad',
      detail: `${booking.locationName} · ${booking.rejectionReason ?? 'Ad did not pass review'}`,
      status: booking.rejectionNote ?? 'Your ad did not pass review.',
    }
  }),
)

const tiles = {
  warm: 'bg-warning text-icon-warning',
  danger: 'bg-danger text-icon-danger',
}
</script>

<template>
  <BEmptyState
    v-if="!rows.length"
    title="You're all caught up"
    description="Unpaid holds and ads that need replacing will show up here."
    icon="success"
    size="compact"
    class="flex-1 justify-center"
  />
  <ul v-else class="flex flex-col divide-y divide-(--ds-border)">
    <li v-for="row in rows" :key="row.id" class="flex gap-3 px-4 py-3.5">
      <span :class="['grid size-8 shrink-0 place-items-center rounded-full', tiles[row.tone]]">
        <BIcon :name="row.icon" :size="16" />
      </span>
      <div class="flex min-w-0 flex-col gap-0.5">
        <p class="text-body font-medium text-default">{{ row.title }}</p>
        <p class="truncate text-body-sm text-subtle">{{ row.detail }}</p>
        <p
          :class="[
            'text-body-sm',
            row.tone === 'warm' ? 'font-medium text-warning' : 'text-subtlest',
          ]"
        >
          {{ row.status }}
        </p>
      </div>
    </li>
  </ul>
</template>
