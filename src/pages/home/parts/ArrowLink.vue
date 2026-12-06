<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'

import { BIcon } from '@/components/ui'

/** "Learn more →" style link. The arrow nudges forward on hover. */
withDefaults(defineProps<{ to: RouteLocationRaw; inverse?: boolean }>(), { inverse: false })
</script>

<template>
  <RouterLink
    :to="to"
    :class="[
      'group inline-flex items-center gap-1.5 rounded-xs text-body font-semibold underline-offset-4 hover:underline',
      inverse ? 'text-inverse' : 'text-default',
    ]"
  >
    <slot />
    <BIcon
      name="arrowRight"
      :size="16"
      class="transition-transform duration-150 ease-out-practical group-hover:translate-x-0.5"
    />
  </RouterLink>
</template>
