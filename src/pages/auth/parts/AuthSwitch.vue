<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'

/** "New to Buhmol? Create an account" under a form. Replaces the screen, so Back still closes. */
defineProps<{ prompt: string; label: string; to: RouteLocationRaw }>()
</script>

<template>
  <p class="text-center text-body text-subtle">
    {{ prompt }}
    <RouterLink
      :to="to"
      replace
      class="rounded-xs font-medium text-link underline-offset-2 hover:underline"
    >
      {{ label }}
    </RouterLink>
  </p>
</template>
