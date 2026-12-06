<script setup lang="ts">
import { BButton, BEmptyState } from '@/components/ui'
</script>

<template>
  <section class="ds-container grid min-h-dvh place-items-center">
    <BEmptyState
      title="We can't find that page"
      description="The link may be broken, or the page may have moved. Check the address or go back to the home page."
      icon="search"
    >
      <BButton appearance="primary" to="/">Go to home page</BButton>
    </BEmptyState>
  </section>
</template>
