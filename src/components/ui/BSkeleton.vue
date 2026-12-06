<script setup lang="ts">
/**
 * A grey placeholder the exact size of the content it stands in for, so nothing jumps when data
 * arrives. A soft sheen sweeps across it (Affect UI). Hidden from screen readers: mark the loading
 * region with aria-busy instead.
 */
withDefaults(
  defineProps<{
    width?: string
    height?: string
    radius?: 'sm' | 'md' | 'lg' | 'full'
    /** Centre the bar in a box as tall as one line of body text, so rows keep their height. */
    text?: boolean
  }>(),
  { width: '100%', height: '0.75rem', radius: 'sm' },
)

const radiusClass = { sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg', full: 'rounded-full' }
</script>

<template>
  <span
    :class="text ? 'flex h-5 items-center' : 'block'"
    :style="{ width, maxWidth: '100%' }"
    aria-hidden="true"
  >
    <span
      :class="[
        'block w-full animate-shimmer bg-skeleton bg-size-[300%_100%]',
        'bg-[linear-gradient(90deg,transparent_35%,rgb(255_255_255/0.6)_50%,transparent_65%)]',
        radiusClass[radius],
      ]"
      :style="{ height }"
    />
  </span>
</template>
