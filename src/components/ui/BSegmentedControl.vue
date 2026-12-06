<script setup lang="ts" generic="T extends string">
import { nextTick, onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from 'vue'

/**
 * Pick one of a few options that change what's shown next to it: a pricing period, a package size.
 * A radio group underneath, so arrow keys move between options and screen readers announce
 * "1 of 4". The selected pill slides to the new option (Affect UI).
 *
 * Use BTabs when each option shows a different panel of content, and BRadioGroup in forms.
 */
const props = withDefaults(
  defineProps<{
    options: { value: T; label: string }[]
    /** Names the group for screen readers. Shown only when `showLabel` is set. */
    label: string
    showLabel?: boolean
    size?: 'sm' | 'md'
    fullWidth?: boolean
  }>(),
  { size: 'md' },
)

const model = defineModel<T>({ required: true })
const name = useId()
const track = useTemplateRef<HTMLElement>('track')
const pill = ref({ left: 0, width: 0, ready: false })

function measure() {
  const selected = track.value?.querySelector<HTMLElement>('[data-selected="true"]')
  if (!selected) return
  pill.value = { left: selected.offsetLeft, width: selected.offsetWidth, ready: true }
}

let observer: ResizeObserver | undefined
onMounted(() => {
  measure()
  if (typeof ResizeObserver !== 'undefined' && track.value) {
    observer = new ResizeObserver(measure)
    observer.observe(track.value)
  }
})
onBeforeUnmount(() => observer?.disconnect())
watch(model, () => nextTick(measure))
watch(
  () => props.options,
  () => nextTick(measure),
  { deep: true },
)
</script>

<template>
  <fieldset :class="['min-w-0', fullWidth ? 'flex w-full flex-col' : 'inline-flex flex-col']">
    <legend :class="showLabel ? 'mb-1.5 text-body-sm font-semibold text-subtle' : 'sr-only'">
      {{ label }}
    </legend>
    <div
      ref="track"
      :class="[
        'relative flex rounded-lg bg-neutral p-1',
        fullWidth ? 'w-full' : 'w-fit max-w-full overflow-x-auto',
      ]"
    >
      <span
        aria-hidden="true"
        :class="[
          'absolute top-1 bottom-1 left-0 rounded-md bg-surface shadow-raised',
          pill.ready
            ? 'transition-[transform,width] duration-250 ease-out-quart motion-reduce:transition-none'
            : 'opacity-0',
        ]"
        :style="{ width: `${pill.width}px`, transform: `translateX(${pill.left}px)` }"
      />
      <label
        v-for="option in options"
        :key="option.value"
        :data-selected="option.value === model"
        :class="[
          'relative flex cursor-pointer items-center justify-center rounded-md font-medium whitespace-nowrap select-none',
          'transition-colors duration-150 ease-out-practical has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focused',
          size === 'sm' ? 'h-7 px-2.5 text-body-sm' : 'h-8 px-3.5 text-body',
          fullWidth && 'flex-1',
          option.value === model ? 'text-default' : 'text-subtle hover:text-default',
        ]"
      >
        <input v-model="model" type="radio" :name="name" :value="option.value" class="sr-only" />
        {{ option.label }}
      </label>
    </div>
  </fieldset>
</template>
