<script setup lang="ts">
import { BIcon, BSkeleton, type IconName } from '@/components/ui'

/**
 * One headline number. The icon tile's colour only tells the cards apart at a glance; the title
 * says what the number is. No trend chip: there is no earlier period to compare with honestly.
 */
defineProps<{
  title: string
  value: string
  /** A shorter value for phones, where cards sit two to a row: "₦29.5M". */
  shortValue?: string
  note: string
  icon: IconName
  tone: 'green' | 'purple' | 'gray' | 'warm'
  loading?: boolean
}>()

const tiles = {
  green: 'bg-accent-green-subtler text-icon-accent-green',
  purple: 'bg-accent-purple-subtler text-icon',
  gray: 'bg-accent-gray-subtlest text-icon',
  warm: 'bg-warning text-icon-warning',
}
</script>

<template>
  <div
    class="flex min-w-0 flex-col gap-3 rounded-xl border border-default bg-surface p-3 sm:gap-4 sm:p-4"
  >
    <div class="flex items-center gap-3">
      <span :class="['grid size-9 shrink-0 place-items-center rounded-lg', tiles[tone]]">
        <BIcon :name="icon" :size="20" />
      </span>
      <h2 class="truncate text-body font-medium text-subtle">{{ title }}</h2>
    </div>
    <div v-if="loading" class="flex flex-col gap-2" aria-hidden="true">
      <BSkeleton width="40%" height="28px" />
      <BSkeleton width="70%" text />
    </div>
    <div v-else class="flex flex-col gap-1">
      <p class="text-metric-md text-default tabular-nums sm:text-metric-lg">
        <template v-if="shortValue">
          <span class="sm:hidden" aria-hidden="true">{{ shortValue }}</span>
          <span class="max-sm:sr-only">{{ value }}</span>
        </template>
        <template v-else>{{ value }}</template>
      </p>
      <p class="text-body-sm text-subtlest">{{ note }}</p>
    </div>
  </div>
</template>
