<script setup lang="ts" generic="T extends string">
import { nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'

import BBadge from './BBadge.vue'

/**
 * Switch between views of the same content. The underline glides to the selected tab (Affect UI).
 * Keyboard: arrow keys move and select, Home and End jump. Render each panel with
 * `id="{idPrefix}-panel-{value}"` and `role="tabpanel"`.
 */
const props = defineProps<{
  tabs: { value: T; label: string; count?: number }[]
  label: string
  idPrefix: string
}>()

const model = defineModel<T>({ required: true })
const list = useTemplateRef<HTMLElement>('list')
const indicator = ref({ left: 0, width: 0, ready: false })

function updateIndicator() {
  const active = list.value?.querySelector<HTMLElement>('[aria-selected="true"]')
  if (!active) return
  indicator.value = { left: active.offsetLeft, width: active.offsetWidth, ready: true }
}

function onKeydown(event: KeyboardEvent) {
  const index = props.tabs.findIndex((tab) => tab.value === model.value)
  const last = props.tabs.length - 1
  const next =
    event.key === 'ArrowRight'
      ? index === last
        ? 0
        : index + 1
      : event.key === 'ArrowLeft'
        ? index === 0
          ? last
          : index - 1
        : event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? last
            : null
  if (next === null) return
  event.preventDefault()
  model.value = props.tabs[next]!.value
  void nextTick(() => list.value?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus())
}

watch(model, () => nextTick(updateIndicator))
onMounted(() => {
  updateIndicator()
  window.addEventListener('resize', updateIndicator, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('resize', updateIndicator))
</script>

<template>
  <div class="relative border-b-2 border-default">
    <div
      ref="list"
      role="tablist"
      :aria-label="label"
      class="flex gap-1 overflow-x-auto"
      @keydown="onKeydown"
    >
      <button
        v-for="tab in tabs"
        :id="`${idPrefix}-tab-${tab.value}`"
        :key="tab.value"
        type="button"
        role="tab"
        :aria-selected="model === tab.value"
        :aria-controls="`${idPrefix}-panel-${tab.value}`"
        :tabindex="model === tab.value ? 0 : -1"
        :class="[
          'relative flex h-10 shrink-0 items-center gap-2 rounded-t-md px-3 text-body font-medium transition-colors duration-150 ease-out-practical',
          '[&:focus-visible]:-outline-offset-2',
          model === tab.value
            ? 'text-selected'
            : 'text-subtle hover:bg-neutral-subtle-hovered hover:text-default',
        ]"
        @click="model = tab.value"
      >
        {{ tab.label }}
        <BBadge
          v-if="tab.count !== undefined"
          :value="tab.count"
          :appearance="model === tab.value ? 'primary' : 'default'"
        />
      </button>
    </div>
    <span
      aria-hidden="true"
      :class="[
        'absolute -bottom-0.5 h-0.5 rounded-full bg-brand-bold',
        indicator.ready && 'transition-[left,width] duration-250 ease-out-quart',
      ]"
      :style="{ left: `${indicator.left}px`, width: `${indicator.width}px` }"
    />
  </div>
</template>
