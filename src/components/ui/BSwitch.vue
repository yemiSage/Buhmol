<script setup lang="ts">
import { useId } from 'vue'

/**
 * On or off for a setting that applies immediately. If the change needs a Save button, use a
 * checkbox instead. The thumb stretches while pressed (Affect UI).
 */
defineProps<{
  label: string
  description?: string
  disabled?: boolean
  /** Put the switch after the text, across the row: the settings-list layout. */
  trailing?: boolean
}>()

const model = defineModel<boolean>({ default: false })
const id = useId()
</script>

<template>
  <label
    :class="[
      'group flex items-start gap-3 text-body',
      trailing && 'flex-row-reverse justify-between',
      disabled ? 'cursor-not-allowed text-disabled' : 'cursor-pointer text-default',
    ]"
  >
    <span class="relative mt-px inline-flex shrink-0">
      <input
        :id="id"
        v-model="model"
        type="checkbox"
        role="switch"
        :aria-checked="model"
        :disabled="disabled"
        :aria-describedby="description ? `${id}-desc` : undefined"
        class="peer absolute inset-[-6px] m-0 cursor-[inherit] opacity-0"
      />
      <span
        :class="[
          'pointer-events-none relative block h-5 w-8 rounded-full transition-colors duration-200 ease-out-practical',
          'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focused',
          disabled
            ? 'bg-disabled'
            : model
              ? 'bg-brand-bold group-hover:bg-brand-bold-hovered'
              : 'bg-(--ds-border-input) group-hover:bg-(--ds-border-bold)',
        ]"
      />
      <span
        :class="[
          'pointer-events-none absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow-raised transition-[transform,width] duration-250 ease-out-quart',
          model && 'translate-x-3',
          !disabled && 'peer-active:w-5',
          !disabled && model && 'peer-active:translate-x-2',
        ]"
      />
    </span>
    <span class="flex min-w-0 flex-col">
      <span>{{ label }}</span>
      <span v-if="description" :id="`${id}-desc`" class="text-body-sm text-subtlest">{{
        description
      }}</span>
    </span>
  </label>
</template>
