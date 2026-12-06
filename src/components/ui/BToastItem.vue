<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

import type { Toast } from '@/stores/toasts'

import BIcon from './BIcon.vue'
import type { IconName } from './icons'

/** One toast. Its timer pauses while hovered, focused, or while the tab is hidden. */
const props = defineProps<{ toast: Toast; paused: boolean }>()
const emit = defineEmits<{ dismiss: [] }>()

const icons: Record<Toast['appearance'], { name: IconName; class: string }> = {
  success: { name: 'success', class: 'text-icon-success' },
  error: { name: 'error', class: 'text-icon-danger' },
  warning: { name: 'warning', class: 'text-icon-warning' },
  info: { name: 'info', class: 'text-icon-information' },
}

const remaining = ref(props.toast.duration)
let startedAt = 0
let timer: ReturnType<typeof setTimeout> | undefined

function start() {
  if (!props.toast.duration || props.paused || document.hidden) return
  startedAt = Date.now()
  timer = setTimeout(() => emit('dismiss'), remaining.value)
}

function stop() {
  if (!timer) return
  clearTimeout(timer)
  timer = undefined
  remaining.value -= Date.now() - startedAt
}

function onVisibility() {
  if (document.hidden) stop()
  else start()
}

onMounted(() => {
  start()
  document.addEventListener('visibilitychange', onVisibility)
})
onBeforeUnmount(() => {
  stop()
  document.removeEventListener('visibilitychange', onVisibility)
})

defineExpose({ start, stop })

function runAction() {
  props.toast.action?.onClick()
  emit('dismiss')
}
</script>

<template>
  <div
    :role="toast.appearance === 'error' ? 'alert' : 'status'"
    class="pointer-events-auto flex w-full gap-3 rounded-lg bg-surface-overlay p-4 shadow-overlay sm:w-90"
  >
    <BIcon
      :name="icons[toast.appearance].name"
      :size="20"
      variant="bold"
      :class="['mt-px', icons[toast.appearance].class]"
    />
    <div class="flex min-w-0 flex-1 flex-col gap-1">
      <p class="text-heading-xs">{{ toast.title }}</p>
      <p v-if="toast.description" class="text-body text-subtle">{{ toast.description }}</p>
      <button
        v-if="toast.action"
        type="button"
        class="mt-1 self-start rounded-xs text-body font-medium text-link hover:underline"
        @click="runAction"
      >
        {{ toast.action.label }}
      </button>
    </div>
    <button
      type="button"
      class="-mt-1 -mr-1 grid size-7 shrink-0 place-items-center rounded-md text-icon-subtle hover:bg-neutral-subtle-hovered"
      aria-label="Dismiss"
      @click="emit('dismiss')"
    >
      <BIcon name="close" :size="16" />
    </button>
  </div>
</template>
