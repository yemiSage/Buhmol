<script setup lang="ts">
import { BButton } from '@/components/ui'

const showDesignSystem = import.meta.env.VITE_ENABLE_DEV_TOOLS === 'true'
</script>

<template>
  <section class="ds-container flex min-h-dvh flex-col items-start justify-center gap-6 py-16">
    <p class="text-body-sm font-medium text-subtle">Buhmol Media · Foundation build</p>
    <h1 class="max-w-2xl text-display-md text-default">Digital billboard advertising in Lagos.</h1>
    <p class="max-w-xl text-body-lg text-subtle">
      The project foundation is in place. The public website starts in Phase 1, after the foundation
      is reviewed and approved.
    </p>
    <BButton
      v-if="showDesignSystem"
      appearance="primary"
      size="lg"
      to="/design-system"
      icon-after="arrowRight"
    >
      Open the design system
    </BButton>
  </section>
</template>
