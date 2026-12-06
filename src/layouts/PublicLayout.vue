<script setup lang="ts">
import { useRoute } from 'vue-router'

import PublicFooter from '@/components/layout/PublicFooter.vue'
import PublicHeader from '@/components/layout/PublicHeader.vue'

import AuthOverlay from './public/AuthOverlay.vue'

const route = useRoute()
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-canvas">
    <PublicHeader />
    <main id="main" tabindex="-1" class="flex-1 outline-none">
      <slot />
    </main>
    <PublicFooter />
  </div>
  <AuthOverlay v-if="route.meta.overlay" />
</template>
