<script setup lang="ts">
import { computed, type Component } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'

import BIcon from './BIcon.vue'
import BSpinner from './BSpinner.vue'
import type { IconName } from './icons'

/**
 * Buttons trigger actions. Use `to` or `href` only when the action is navigation; it then renders a
 * link, which screen readers and "open in new tab" treat correctly.
 *
 * One primary button per area (Atlassian). Prefer leaving buttons enabled and explaining errors
 * over disabling them.
 */
const props = withDefaults(
  defineProps<{
    /** `bold` is dark neutral, for public-site calls to action on warm surfaces. */
    appearance?: 'primary' | 'bold' | 'default' | 'subtle' | 'danger' | 'warning'
    /** sm 32px (dense admin UI) · md 40px (default) · lg 48px (marketing calls to action) */
    size?: 'sm' | 'md' | 'lg'
    type?: 'button' | 'submit' | 'reset'
    iconBefore?: IconName
    iconAfter?: IconName
    loading?: boolean
    disabled?: boolean
    fullWidth?: boolean
    to?: RouteLocationRaw
    href?: string
  }>(),
  {
    appearance: 'default',
    size: 'md',
    type: 'button',
    iconBefore: undefined,
    iconAfter: undefined,
    to: undefined,
    href: undefined,
  },
)

// Declared, so a parent's @click is not a fallthrough listener and can be held back while busy.
const emit = defineEmits<{ click: [event: MouseEvent] }>()

const tag = computed<Component | string>(() =>
  props.to ? RouterLink : props.href ? 'a' : 'button',
)
const linkProps = computed<Record<string, unknown>>(() =>
  props.to ? { to: props.to } : props.href ? { href: props.href } : {},
)

const appearanceClass = {
  primary: 'bg-brand-bold text-inverse hover:bg-brand-bold-hovered active:bg-brand-bold-pressed',
  bold: 'bg-neutral-bold text-inverse hover:bg-neutral-bold-hovered active:bg-neutral-bold-pressed',
  default:
    'bg-surface text-subtle border border-default shadow-[0_1px_1px_#1e1f210f] hover:bg-neutral-subtle-hovered active:bg-neutral-subtle-pressed',
  subtle:
    'bg-neutral-subtle text-subtle hover:bg-neutral-subtle-hovered active:bg-neutral-subtle-pressed',
  danger: 'bg-danger-bold text-inverse hover:bg-danger-bold-hovered active:bg-danger-bold-pressed',
  warning:
    'bg-warning-bold text-warning-inverse hover:bg-warning-bold-hovered active:bg-warning-bold-pressed',
}

const sizeClass = {
  sm: 'h-8 gap-1.5 px-3 text-body',
  md: 'h-10 gap-2 px-4 text-body',
  lg: 'h-12 gap-2 px-5 text-body-lg',
}

const iconSize = computed(() => (props.size === 'lg' ? 20 : 16))
const inactive = computed(() => props.disabled || props.loading)

/** Loading and disabled buttons ignore clicks, so a slow request can't be submitted twice. */
function onClick(event: MouseEvent) {
  if (inactive.value) {
    event.preventDefault()
    return
  }
  emit('click', event)
}
</script>

<template>
  <component
    :is="tag"
    v-bind="linkProps"
    :type="tag === 'button' ? type : undefined"
    :disabled="tag === 'button' && disabled ? true : undefined"
    :aria-disabled="tag !== 'button' && disabled ? 'true' : undefined"
    :aria-busy="loading || undefined"
    :class="[
      'relative inline-flex max-w-full shrink-0 items-center justify-center rounded-md font-medium whitespace-nowrap select-none',
      'transition-[background-color,border-color,color,transform] duration-150 ease-out-practical',
      sizeClass[size],
      fullWidth && 'w-full',
      disabled
        ? 'pointer-events-none cursor-not-allowed border-transparent bg-disabled text-disabled shadow-none'
        : [appearanceClass[appearance], !loading && 'motion-safe:active:scale-[0.97]'],
      loading && 'cursor-progress',
    ]"
    @click="onClick"
  >
    <span :class="['inline-flex min-w-0 items-center gap-[inherit]', loading && 'opacity-0']">
      <BIcon v-if="iconBefore" :name="iconBefore" :size="iconSize" />
      <span class="truncate"><slot /></span>
      <BIcon v-if="iconAfter" :name="iconAfter" :size="iconSize" />
    </span>
    <span v-if="loading" class="absolute inset-0 grid place-items-center">
      <BSpinner :size="iconSize" />
    </span>
  </component>
</template>
