<script setup lang="ts">
import PublicFooter from '@/components/layout/PublicFooter.vue'
import PublicHeader from '@/components/layout/PublicHeader.vue'
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-canvas">
    <PublicHeader />
    <main id="main" tabindex="-1" class="flex-1 outline-none">
      <slot />
    </main>
    <PublicFooter />
  </div>
</template>
