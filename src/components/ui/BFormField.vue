<script setup lang="ts">
import { computed, useId } from 'vue'

import BIcon from './BIcon.vue'

/**
 * The frame around every form control: label, required or optional marker, hint and error, all
 * wired to the control with ids. Controls receive `{ id, describedBy, invalid }` through the slot.
 */
const props = defineProps<{
  label?: string
  hint?: string
  error?: string
  required?: boolean
  /** Shows "(optional)". Mark whichever is rarer in a form: required or optional, not both. */
  optional?: boolean
  /** Visually hide the label, keep it for screen readers. Use only when the context is obvious. */
  hideLabel?: boolean
  /** Use a fieldset + legend, for groups of radios or checkboxes. */
  as?: 'div' | 'fieldset'
  id?: string
}>()

const autoId = useId()
const id = computed(() => props.id ?? autoId)
const hintId = computed(() => `${id.value}-hint`)
const errorId = computed(() => `${id.value}-error`)
const describedBy = computed(
  () =>
    [props.hint && hintId.value, props.error && errorId.value].filter(Boolean).join(' ') ||
    undefined,
)
</script>

<template>
  <component :is="as ?? 'div'" class="flex min-w-0 flex-col gap-1">
    <component
      :is="as === 'fieldset' ? 'legend' : 'label'"
      v-if="label"
      :for="as === 'fieldset' ? undefined : id"
      :class="[
        'text-body font-medium text-subtle',
        hideLabel && 'sr-only',
        as === 'fieldset' && 'mb-1',
      ]"
    >
      {{ label }}
      <span v-if="required" class="text-danger" aria-hidden="true">*</span>
      <span v-if="optional" class="font-regular text-subtlest">(optional)</span>
    </component>

    <slot :id="id" :described-by="describedBy" :invalid="!!error" />

    <div v-if="hint || $slots.meta" class="flex items-start justify-between gap-3">
      <p v-if="hint" :id="hintId" class="text-body-sm text-subtlest">{{ hint }}</p>
      <!-- Field extras on the hint row, such as a character counter. -->
      <div v-if="$slots.meta" class="ml-auto shrink-0"><slot name="meta" /></div>
    </div>
    <p
      v-if="error"
      :id="errorId"
      class="flex animate-message-in items-start gap-1 text-body-sm text-danger"
    >
      <BIcon name="error" :size="12" variant="bold" class="mt-0.5" />
      <span>{{ error }}</span>
    </p>
  </component>
</template>
