<script setup lang="ts">
import { BButton, BEmptyState } from '@/components/ui'
</script>

<template>
  <section class="ds-container grid min-h-dvh place-items-center">
    <BEmptyState
      title="You don't have access to this page"
      description="Your account doesn't have permission to view it. If you think this is a mistake, ask an administrator."
      icon="lock"
    >
      <BButton appearance="primary" to="/">Go to home page</BButton>
    </BEmptyState>
  </section>
</template>
