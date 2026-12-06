<script setup lang="ts">
/**
 * Placeholder logo: the Buhmol name, handwritten. `inherit` takes the text colour from its parent,
 * for use over photos. OPEN: swap for Buhmol's logo files.
 */
defineProps<{ inherit?: boolean }>()
</script>

<template>
  <span
    :class="[
      'inline-block font-script text-[1.875rem] leading-none font-bold tracking-tight',
      !inherit && 'text-default',
    ]"
  >
    Buhmol
  </span>
</template>
