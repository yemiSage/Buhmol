<script setup lang="ts">
import BIcon from './BIcon.vue'
import type { IconName } from './icons'

/**
 * An inline message about a section of the page (Atlassian section message): a hold that is about
 * to expire, a rejected ad, a location that is Coming Soon. Stays until the situation changes,
 * unlike a toast. Put actions in the `actions` slot.
 */
withDefaults(
  defineProps<{
    appearance?: 'information' | 'success' | 'warning' | 'error' | 'discovery'
    title?: string
  }>(),
  { appearance: 'information', title: undefined },
)

const styles: Record<string, { box: string; icon: string; name: IconName }> = {
  information: { box: 'bg-information', icon: 'text-icon-information', name: 'info' },
  success: { box: 'bg-success', icon: 'text-icon-success', name: 'success' },
  warning: { box: 'bg-warning', icon: 'text-icon-warning', name: 'warning' },
  error: { box: 'bg-danger', icon: 'text-icon-danger', name: 'error' },
  discovery: { box: 'bg-discovery', icon: 'text-icon-discovery', name: 'info' },
}
</script>

<template>
  <section
    :class="['flex gap-3 rounded-lg p-4', styles[appearance]!.box]"
    :role="appearance === 'error' || appearance === 'warning' ? 'alert' : undefined"
  >
    <BIcon
      :name="styles[appearance]!.name"
      :size="20"
      variant="bold"
      :class="['mt-px', styles[appearance]!.icon]"
    />
    <div class="flex min-w-0 flex-1 flex-col gap-1">
      <h3 v-if="title" class="text-heading-xs text-default">{{ title }}</h3>
      <div class="text-body text-default"><slot /></div>
      <div v-if="$slots.actions" class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <slot name="actions" />
      </div>
    </div>
  </section>
</template>
