<script setup lang="ts">
import BIcon from './BIcon.vue'
import type { IconName } from './icons'

/**
 * What a list, table or page shows when there's nothing yet. Always say why it's empty and offer
 * the next step. Two cases read differently: "no bookings yet" (first use) and "no bookings match"
 * (filters), which offers to clear the filters.
 */
withDefaults(
  defineProps<{
    title: string
    description?: string
    icon?: IconName
    tone?: 'neutral' | 'danger'
    size?: 'compact' | 'default'
  }>(),
  { icon: 'search', tone: 'neutral', size: 'default', description: undefined },
)
</script>

<template>
  <div
    :class="[
      'mx-auto flex max-w-md flex-col items-center text-center',
      size === 'compact' ? 'gap-2 py-8' : 'gap-3 py-16',
    ]"
  >
    <span
      :class="[
        'grid place-items-center rounded-lg',
        size === 'compact' ? 'size-10' : 'size-12',
        tone === 'danger' ? 'bg-danger text-icon-danger' : 'bg-neutral text-icon-subtle',
      ]"
    >
      <BIcon :name="icon" :size="size === 'compact' ? 20 : 24" />
    </span>
    <h3 :class="size === 'compact' ? 'text-heading-xs' : 'text-heading-sm'">{{ title }}</h3>
    <p v-if="description" class="text-body text-subtle">{{ description }}</p>
    <div v-if="$slots.default" class="mt-2 flex flex-wrap justify-center gap-2"><slot /></div>
  </div>
</template>
