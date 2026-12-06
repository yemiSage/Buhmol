<script setup lang="ts">
/**
 * Placeholder Buhmol mark: a screen split into the eight slots of the loop, one of them yours.
 * The slots are cut out of the shape, so it works on any background. `plain` drops the highlighted
 * slot, for watermarks.
 * OPEN: replace with Buhmol's logo when the brand assets arrive.
 */
withDefaults(defineProps<{ size?: number; plain?: boolean }>(), { size: 28, plain: false })

const cell = (index: number) => ({ x: 6 + (index % 4) * 5.5, y: 10 + Math.floor(index / 4) * 7 })
const cells = Array.from({ length: 8 }, (_, index) => cell(index))
const highlight = cell(2)

// Rounded square, then each slot as a hole (even-odd fill).
const shape = [
  'M8 0H24A8 8 0 0 1 32 8V24A8 8 0 0 1 24 32H8A8 8 0 0 1 0 24V8A8 8 0 0 1 8 0Z',
  ...cells.map(
    ({ x, y }) =>
      `M${x + 1} ${y}h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z`,
  ),
].join('')
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 32 32" aria-hidden="true" class="shrink-0">
    <path :d="shape" fill-rule="evenodd" class="fill-current" />
    <rect
      v-if="!plain"
      :x="highlight.x"
      :y="highlight.y"
      width="4"
      height="5"
      rx="1"
      class="fill-(--ds-background-accent-green-subtler)"
    />
  </svg>
</template>
