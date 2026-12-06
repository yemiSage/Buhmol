<script setup lang="ts">
import { computed, ref } from 'vue'

import type { BucketKey, BucketShare } from '../overview'

/**
 * Bookings by status group as a 100-dot grid: each dot is 1% of all bookings. The legend carries
 * the names, counts and percentages, so colour is never the only cue. Hover or focus a legend row,
 * or hover a dot, to pick out one group.
 */
const props = defineProps<{ shares: BucketShare[]; total: number }>()

const fills: Record<BucketKey, string> = {
  attention: 'bg-chart-attention',
  progress: 'bg-chart-progress',
  live: 'bg-chart-live',
  done: 'bg-chart-done',
}

const dots = computed(() => props.shares.flatMap((share) => Array(share.percent).fill(share.key)))
const active = ref<BucketKey | null>(null)
const activeShare = computed(() => props.shares.find((s) => s.key === active.value) ?? null)
const plural = (count: number) => `${count} booking${count === 1 ? '' : 's'}`
</script>

<template>
  <div class="flex flex-col gap-6 p-4 sm:flex-row sm:items-center sm:gap-8 sm:p-5">
    <div class="flex shrink-0 flex-col gap-3" aria-hidden="true">
      <div class="grid w-fit grid-cols-10 gap-1.5" @pointerleave="active = null">
        <span
          v-for="(key, index) in dots"
          :key="index"
          :class="[
            'size-3.5 rounded-full transition-opacity duration-150 sm:size-4',
            fills[key as BucketKey],
            active && active !== key ? 'opacity-20' : 'opacity-100',
          ]"
          @pointerenter="active = key"
        />
      </div>
      <p class="h-4 text-body-sm text-subtle">
        <template v-if="activeShare">
          {{ activeShare.label }}: {{ plural(activeShare.count) }} ({{ activeShare.percent }}%)
        </template>
        <template v-else>{{ plural(total) }} in all · 1 dot = 1%</template>
      </p>
    </div>

    <ul class="flex min-w-0 flex-1 flex-col divide-y divide-(--ds-border)">
      <li
        v-for="share in shares"
        :key="share.key"
        tabindex="0"
        :class="[
          'flex items-center gap-3 rounded-md py-2.5 outline-offset-2 transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-(--ds-border-focused)',
          active && active !== share.key ? 'opacity-50' : '',
        ]"
        @pointerenter="active = share.key"
        @pointerleave="active = null"
        @focus="active = share.key"
        @blur="active = null"
      >
        <span :class="['size-2.5 shrink-0 rounded-full', fills[share.key]]" aria-hidden="true" />
        <span class="flex-1 text-body text-default">{{ share.label }}</span>
        <span class="text-body font-medium text-default tabular-nums">{{ share.count }}</span>
        <span
          class="w-12 rounded-full bg-neutral px-2 py-0.5 text-center text-body-sm text-subtle tabular-nums"
        >
          {{ share.percent }}%
        </span>
      </li>
    </ul>
  </div>
</template>
