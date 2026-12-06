<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { RouterView, useRoute } from 'vue-router'

import { BToaster } from '@/components/ui'
import { layouts } from '@/layouts'

const route = useRoute()
const layout = computed(() => layouts[route.meta.layout ?? 'blank'])

// Static checks, so production builds drop the panel and the mock backend it imports entirely.
const DevPanel =
  import.meta.env.VITE_ENABLE_DEV_TOOLS === 'true' && import.meta.env.VITE_API_MODE !== 'http'
    ? defineAsyncComponent(() => import('@/components/dev/DevPanel.vue'))
    : null
</script>

<template>
  <a
    href="#main"
    class="fixed top-2 left-2 z-(--z-tooltip) -translate-y-16 rounded-md bg-surface-overlay px-3 py-2 text-body font-medium shadow-overlay focus:translate-y-0"
  >
    Skip to content
  </a>
  <component :is="layout">
    <RouterView />
  </component>
  <BToaster />
  <component :is="DevPanel" v-if="DevPanel" />
</template>
