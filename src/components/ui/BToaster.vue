<script setup lang="ts">
import { ref, useTemplateRef, watch } from 'vue'

import { useToastStore } from '@/stores/toasts'

import BToastItem from './BToastItem.vue'

/**
 * The toast region (Atlassian "flags"). Mount once in App.vue. Toasts enter from the bottom-left on
 * desktop and span the width on phones. Hovering or focusing the stack pauses every timer.
 */
const store = useToastStore()
const paused = ref(false)
const items = useTemplateRef<InstanceType<typeof BToastItem>[]>('items')

watch(paused, (isPaused) => {
  for (const item of items.value ?? []) {
    if (isPaused) item.stop()
    else item.start()
  }
})
</script>

<template>
  <section
    aria-label="Notifications"
    class="pointer-events-none fixed inset-x-3 bottom-3 z-(--z-flag) flex flex-col-reverse gap-2 sm:inset-x-auto sm:bottom-6 sm:left-6"
    @pointerenter="paused = true"
    @pointerleave="paused = false"
    @focusin="paused = true"
    @focusout="paused = false"
  >
    <TransitionGroup
      enter-active-class="transition-[opacity,transform] duration-250 ease-out-bold"
      enter-from-class="opacity-0 -translate-x-1/2 max-sm:translate-x-0 max-sm:translate-y-4"
      leave-active-class="transition-[opacity,transform] duration-200 ease-in-practical"
      leave-to-class="opacity-0 -translate-x-4 max-sm:translate-x-0"
      move-class="transition-transform duration-250 ease-inout-bold"
    >
      <BToastItem
        v-for="toast in store.toasts"
        :key="toast.id"
        ref="items"
        :toast="toast"
        :paused="paused"
        @dismiss="store.dismiss(toast.id)"
      />
    </TransitionGroup>
  </section>
</template>
