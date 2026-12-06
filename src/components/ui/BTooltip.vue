<script lang="ts">
/** Once one tooltip has shown, neighbours show at once for a short while (Affect UI pattern). */
let lastHiddenAt = 0
const WARM_WINDOW_MS = 300
</script>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, useTemplateRef } from 'vue'

/**
 * A short text label for one control: the name of an icon button, or the full text of a truncated
 * label. Never put essential information or anything clickable in a tooltip; touch screens can't
 * show it.
 *
 * Behaviour: shows 500ms after the pointer rests, immediately on keyboard focus, hides on Escape.
 */
const props = withDefaults(
  defineProps<{
    content: string
    /** `right` is for icon-only items in a collapsed sidebar. */
    placement?: 'top' | 'bottom' | 'right'
    delay?: number
    disabled?: boolean
  }>(),
  { placement: 'top', delay: 500 },
)

const placements = {
  top: 'bottom-full left-1/2 mb-1.5 -translate-x-1/2',
  bottom: 'top-full left-1/2 mt-1.5 -translate-x-1/2',
  right: 'top-1/2 left-full ml-2 -translate-y-1/2',
}

const id = useId()
const visible = ref(false)
const root = useTemplateRef<HTMLElement>('root')
let timer: ReturnType<typeof setTimeout> | undefined

function show(immediate = false) {
  if (props.disabled) return
  clearTimeout(timer)
  const warm = Date.now() - lastHiddenAt < WARM_WINDOW_MS
  if (immediate || warm) visible.value = true
  else timer = setTimeout(() => (visible.value = true), props.delay)
}

function hide() {
  clearTimeout(timer)
  if (visible.value) lastHiddenAt = Date.now()
  visible.value = false
}

function onFocusIn(event: FocusEvent) {
  if ((event.target as HTMLElement).matches(':focus-visible')) show(true)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && visible.value) {
    event.stopPropagation()
    hide()
  }
}

onMounted(() => {
  // Describe the trigger, not the wrapper, so screen readers announce it with the control.
  const trigger = root.value?.firstElementChild
  if (trigger && !props.disabled) {
    const existing = trigger.getAttribute('aria-describedby')
    // An icon button's tooltip repeats its aria-label, so only describe when it adds something.
    if (trigger.getAttribute('aria-label') !== props.content) {
      trigger.setAttribute('aria-describedby', [existing, id].filter(Boolean).join(' '))
    }
  }
})

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <span
    ref="root"
    class="relative inline-flex"
    @pointerenter="(e) => e.pointerType === 'mouse' && show()"
    @pointerleave="hide"
    @focusin="onFocusIn"
    @focusout="hide"
    @click="hide"
    @keydown="onKeydown"
  >
    <slot />
    <Transition
      enter-active-class="transition-[opacity,transform] duration-150 ease-out-practical"
      enter-from-class="opacity-0 translate-y-0.5"
      leave-active-class="transition-opacity duration-100 ease-in-practical"
      leave-to-class="opacity-0"
    >
      <span
        v-if="visible"
        :id="id"
        role="tooltip"
        :class="[
          'pointer-events-none absolute z-(--z-tooltip) w-max max-w-60 rounded-sm bg-neutral-bold px-1.5 py-0.5 text-body-sm text-inverse',
          placements[placement],
        ]"
      >
        {{ content }}
      </span>
    </Transition>
  </span>
</template>
