<script setup lang="ts">
/**
 * A turning arc for work happening right now, inside a button or a row. For whole regions that are
 * loading, use BSkeleton instead so the layout keeps its shape.
 */
withDefaults(defineProps<{ size?: 12 | 16 | 20 | 24 | 32; label?: string }>(), {
  size: 16,
  label: undefined,
})
</script>

<template>
  <span
    class="inline-flex shrink-0"
    :role="label ? 'status' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
  >
    <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" class="animate-spin">
      <circle
        cx="12"
        cy="12"
        r="9.5"
        stroke="currentColor"
        stroke-opacity="0.25"
        stroke-width="3"
      />
      <path
        d="M21.5 12a9.5 9.5 0 0 0-9.5-9.5"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
      />
    </svg>
  </span>
</template>
