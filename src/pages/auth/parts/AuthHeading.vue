<script setup lang="ts">
import { BIcon, type IconName } from '@/components/ui'

/**
 * The heading of an auth screen. Its id labels the overlay dialog, and the overlay moves focus to
 * it when the screen changes. Result screens add an icon: neutral, success or danger.
 */
withDefaults(
  defineProps<{
    title: string
    description?: string
    icon?: IconName
    tone?: 'neutral' | 'success' | 'danger'
  }>(),
  { description: undefined, icon: undefined, tone: 'neutral' },
)

const tiles = {
  neutral: 'bg-accent-gray-subtlest text-icon',
  success: 'bg-accent-green-subtler text-icon-accent-green',
  danger: 'bg-danger text-icon-danger',
}
</script>

<template>
  <header class="flex flex-col gap-3">
    <span
      v-if="icon"
      :class="['mb-2 grid size-12 place-items-center rounded-full', tiles[tone]]"
      aria-hidden="true"
    >
      <BIcon :name="icon" :size="24" />
    </span>
    <h1
      id="auth-heading"
      data-auth-heading
      tabindex="-1"
      class="text-heading-xxl text-balance text-default outline-none"
    >
      {{ title }}
    </h1>
    <p v-if="description || $slots.default" class="text-body-lg text-pretty text-subtle">
      <slot>{{ description }}</slot>
    </p>
  </header>
</template>
