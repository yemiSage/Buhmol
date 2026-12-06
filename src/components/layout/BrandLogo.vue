<script setup lang="ts">
import BrandMark from './BrandMark.vue'

/**
 * Placeholder logo: the mark plus the name. `inherit` takes the text colour from its parent, for
 * use over photos. OPEN: swap for Buhmol's logo files.
 */
defineProps<{ inherit?: boolean }>()
</script>

<template>
  <span :class="['inline-flex items-center gap-2', !inherit && 'text-default']">
    <BrandMark :size="28" />
    <span class="text-heading-md tracking-tight">Buhmol</span>
  </span>
</template>
