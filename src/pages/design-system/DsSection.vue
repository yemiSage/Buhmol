<script setup lang="ts">
defineProps<{ id: string; title: string; description?: string }>()
</script>

<template>
  <section
    :id="id"
    :aria-labelledby="`${id}-title`"
    class="flex scroll-mt-20 flex-col gap-6 border-t border-default py-12"
  >
    <header class="flex max-w-2xl flex-col gap-2">
      <h2 :id="`${id}-title`" class="text-heading-lg text-default">{{ title }}</h2>
      <p v-if="description" class="text-body text-subtle">{{ description }}</p>
    </header>
    <slot />
  </section>
</template>
