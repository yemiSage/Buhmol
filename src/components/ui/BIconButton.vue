<script setup lang="ts">
import BIcon from './BIcon.vue'
import BTooltip from './BTooltip.vue'
import type { IconName } from './icons'

/**
 * A square button with only an icon. `label` is required: it becomes the accessible name and the
 * tooltip, because an icon alone is not enough for everyone.
 */
withDefaults(
  defineProps<{
    icon: IconName
    label: string
    appearance?: 'default' | 'subtle' | 'primary'
    size?: 'sm' | 'md'
    type?: 'button' | 'submit'
    disabled?: boolean
    /** Pressed state for toggles. */
    pressed?: boolean
    tooltip?: boolean
  }>(),
  { appearance: 'subtle', size: 'md', type: 'button', pressed: undefined, tooltip: true },
)

const appearanceClass = {
  default:
    'border border-default bg-surface text-icon-subtle hover:bg-neutral-subtle-hovered active:bg-neutral-subtle-pressed',
  subtle: 'text-icon-subtle hover:bg-neutral-subtle-hovered active:bg-neutral-subtle-pressed',
  primary:
    'bg-brand-bold text-icon-inverse hover:bg-brand-bold-hovered active:bg-brand-bold-pressed',
}
</script>

<template>
  <BTooltip :content="label" :disabled="!tooltip || disabled">
    <button
      :type="type"
      :aria-label="label"
      :aria-pressed="pressed"
      :disabled="disabled"
      :class="[
        'inline-grid shrink-0 place-items-center rounded-md transition-[background-color,color,transform] duration-150 ease-out-practical',
        size === 'sm' ? 'size-8' : 'size-10',
        disabled
          ? 'cursor-not-allowed text-icon-disabled'
          : [appearanceClass[appearance], 'motion-safe:active:scale-[0.94]'],
        pressed && 'bg-selected text-icon-brand hover:bg-selected-hovered',
      ]"
    >
      <BIcon :name="icon" :size="size === 'sm' ? 16 : 20" />
    </button>
  </BTooltip>
</template>
