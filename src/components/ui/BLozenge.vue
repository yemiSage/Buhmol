<script setup lang="ts">
import type { LozengeAppearance } from '@/lib/booking-status'

/**
 * A short status label (Atlassian lozenge). Colour supports the text; it never carries meaning on
 * its own. Use `bold` sparingly: for the one status on screen that most needs attention.
 * `pulse` adds a live dot for something happening right now (Affect UI).
 */
withDefaults(
  defineProps<{
    appearance?: LozengeAppearance
    bold?: boolean
    pulse?: boolean
    /** Truncate past this width, in px. */
    maxWidth?: number
  }>(),
  { appearance: 'default', maxWidth: 200 },
)

const subtleStyles: Record<LozengeAppearance, string> = {
  default: 'bg-neutral text-subtle',
  success: 'bg-success text-success',
  removed: 'bg-danger text-danger',
  inprogress: 'bg-information text-information',
  new: 'bg-discovery text-discovery',
  moved: 'bg-warning text-warning',
}

const boldStyles: Record<LozengeAppearance, string> = {
  default: 'bg-neutral-bold text-inverse',
  success: 'bg-success-bold text-inverse',
  removed: 'bg-danger-bold text-inverse',
  inprogress: 'bg-information-bold text-inverse',
  new: 'bg-discovery-bold text-inverse',
  moved: 'bg-warning-bold text-warning-inverse',
}
</script>

<template>
  <span
    :class="[
      'inline-flex h-5 items-center gap-1.5 rounded-sm px-1.5 text-body-sm font-semibold whitespace-nowrap',
      bold ? boldStyles[appearance] : subtleStyles[appearance],
    ]"
    :style="{ maxWidth: `${maxWidth}px` }"
  >
    <span v-if="pulse" class="relative flex size-1.5" aria-hidden="true">
      <span
        class="absolute inline-flex size-full rounded-full bg-current opacity-60 motion-safe:animate-ping"
      />
      <span class="relative inline-flex size-1.5 rounded-full bg-current" />
    </span>
    <span class="truncate"><slot /></span>
  </span>
</template>
