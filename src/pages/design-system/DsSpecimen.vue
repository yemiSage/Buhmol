<script setup lang="ts">
/** One labelled example inside a section. */
defineProps<{ title: string; note?: string }>()
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-col gap-0.5">
      <h3 class="text-heading-xxs text-subtle">{{ title }}</h3>
      <p v-if="note" class="text-body-sm text-subtlest">{{ note }}</p>
    </div>
    <div class="rounded-lg border border-default bg-surface p-6">
      <slot />
    </div>
  </div>
</template>
