<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, useTemplateRef, watch } from 'vue'

import BIconButton from './BIconButton.vue'

/**
 * A dialog for a task that needs full attention, or to confirm something that can't be undone.
 * Built on the native <dialog>: focus stays inside, Escape closes, the page behind is inert.
 * On phones it becomes a sheet from the bottom, with actions in thumb reach.
 *
 * Prefer an undo toast over a confirmation when the action can be reversed.
 */
const props = withDefaults(
  defineProps<{
    title: string
    description?: string
    /** sm 400px · md 600px · lg 800px (Atlassian modal widths) */
    size?: 'sm' | 'md' | 'lg'
    /** Close when the backdrop is clicked. Off for forms with unsaved input. */
    closeOnBackdrop?: boolean
    /** Danger dialogs focus the first footer button (put the safe action first) and never close on backdrop. */
    danger?: boolean
  }>(),
  { size: 'md', closeOnBackdrop: true, description: undefined },
)

const open = defineModel<boolean>('open', { default: false })
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const closing = ref(false)
const titleId = useId()
const descriptionId = useId()

const widths = { sm: 'sm:max-w-100', md: 'sm:max-w-150', lg: 'sm:max-w-200' }

function lockScroll(lock: boolean) {
  document.documentElement.style.overflow = lock ? 'hidden' : ''
}

watch(
  open,
  async (isOpen) => {
    await nextTick()
    const el = dialog.value
    if (!el) return
    if (isOpen && !el.open) {
      closing.value = false
      el.showModal()
      lockScroll(true)
      // Danger dialogs start on the safe action: the first footer button ("Keep booking").
      if (props.danger) el.querySelector<HTMLElement>('footer button')?.focus()
    } else if (!isOpen && el.open) {
      // Play the exit animation, then close.
      closing.value = true
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      setTimeout(
        () => {
          el.close()
          closing.value = false
          lockScroll(false)
        },
        reduced ? 0 : 180,
      )
    }
  },
  { immediate: true },
)

function onCancel(event: Event) {
  event.preventDefault()
  open.value = false
}

function onBackdropClick(event: MouseEvent) {
  if (event.target === dialog.value && props.closeOnBackdrop && !props.danger) open.value = false
}

onBeforeUnmount(() => lockScroll(false))
</script>

<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    :aria-describedby="description ? descriptionId : undefined"
    :data-closing="closing || undefined"
    :class="[
      'b-modal z-(--z-modal) m-0 mt-auto w-full max-w-none bg-transparent p-0 sm:m-auto',
      'backdrop:bg-blanket',
      widths[size],
    ]"
    @cancel="onCancel"
    @click="onBackdropClick"
  >
    <div
      class="flex max-h-[92dvh] flex-col rounded-t-xl bg-surface-overlay shadow-overlay sm:max-h-[85dvh] sm:rounded-xl"
    >
      <header class="flex items-start gap-4 px-6 pt-6 pb-2">
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <h2 :id="titleId" class="text-heading-md">{{ title }}</h2>
          <p v-if="description" :id="descriptionId" class="text-body text-subtle">
            {{ description }}
          </p>
        </div>
        <BIconButton
          v-if="!danger"
          icon="close"
          label="Close"
          size="sm"
          class="-mt-1 -mr-2"
          @click="open = false"
        />
      </header>
      <div class="min-h-0 flex-1 overflow-y-auto px-6 py-2"><slot /></div>
      <footer
        v-if="$slots.footer"
        class="flex flex-col-reverse gap-2 px-6 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end"
      >
        <slot name="footer" />
      </footer>
    </div>
  </dialog>
</template>

<style scoped>
/* Enter: blanket fades in, the dialog rises. Exit is quicker than enter. Tokens: DESIGN_TOKENS.md, Motion. */
.b-modal[open] {
  animation: modal-in var(--ds-duration-long) var(--ds-easing-out-bold);
}
.b-modal[open]::backdrop {
  animation: blanket-in var(--ds-duration-long) var(--ds-easing-inout-bold);
}
.b-modal[data-closing] {
  animation: modal-out var(--ds-duration-medium) var(--ds-easing-in-practical) forwards;
}
.b-modal[data-closing]::backdrop {
  animation: blanket-out var(--ds-duration-medium) var(--ds-easing-in-practical) forwards;
}
@keyframes modal-in {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
}
@keyframes modal-out {
  to {
    opacity: 0;
    transform: translateY(12px);
  }
}
@keyframes blanket-in {
  from {
    opacity: 0;
  }
}
@keyframes blanket-out {
  to {
    opacity: 0;
  }
}
</style>
