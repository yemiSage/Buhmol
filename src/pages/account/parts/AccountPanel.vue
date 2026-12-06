<script setup lang="ts">
import { BIcon, type IconName } from '@/components/ui'

/**
 * A dashboard panel: a grey header strip with an icon, title and optional action, then the body.
 * The heading level is h2, under the page's h1.
 */
defineProps<{ title: string; icon: IconName; id: string; meta?: string }>()
</script>

<template>
  <section
    :aria-labelledby="id"
    class="flex min-w-0 flex-col overflow-hidden rounded-xl border border-default bg-surface"
  >
    <header
      class="flex min-h-12 items-center gap-2 border-b border-default bg-surface-sunken px-4 py-2"
    >
      <BIcon :name="icon" :size="16" class="shrink-0 text-icon-subtle" />
      <h2 :id="id" class="truncate text-heading-xs text-default">{{ title }}</h2>
      <span v-if="meta" class="text-body-sm text-subtlest">{{ meta }}</span>
      <div class="ml-auto flex items-center gap-1"><slot name="action" /></div>
    </header>
    <div class="flex flex-1 flex-col"><slot /></div>
  </section>
</template>
