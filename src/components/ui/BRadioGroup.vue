<script setup lang="ts" generic="T extends string">
import { useId } from 'vue'

import BFormField from './BFormField.vue'

/**
 * Pick one from a short list (2 to 5 options) where every option should stay visible.
 * For longer lists use BSelect.
 */
defineProps<{
  label: string
  options: { value: T; label: string; description?: string; disabled?: boolean }[]
  hint?: string
  error?: string
  required?: boolean
  name?: string
  /** Lay options side by side. */
  inline?: boolean
}>()

const model = defineModel<T | ''>({ default: '' })
const autoName = useId()
</script>

<template>
  <BFormField
    v-slot="{ describedBy }"
    as="fieldset"
    :label="label"
    :hint="hint"
    :error="error"
    :required="required"
  >
    <div
      :class="['flex gap-x-6 gap-y-2', inline ? 'flex-row flex-wrap' : 'flex-col']"
      :aria-describedby="describedBy"
    >
      <label
        v-for="option in options"
        :key="option.value"
        :class="[
          'group flex items-start gap-2 text-body',
          option.disabled ? 'cursor-not-allowed text-disabled' : 'cursor-pointer text-default',
        ]"
      >
        <span class="relative mt-0.5 grid size-4 shrink-0 place-items-center">
          <input
            v-model="model"
            type="radio"
            :name="name ?? autoName"
            :value="option.value"
            :disabled="option.disabled"
            :required="required"
            class="peer absolute inset-[-6px] m-0 cursor-[inherit] opacity-0"
          />
          <span
            :class="[
              'pointer-events-none grid size-4 place-items-center rounded-full border-2 transition-[border-color,border-width,background-color] duration-150 ease-out-practical',
              'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focused',
              option.disabled
                ? 'border-disabled bg-disabled'
                : model === option.value
                  ? 'border-[5px] border-brand bg-surface'
                  : error
                    ? 'border-danger bg-input'
                    : 'border-input bg-input group-hover:bg-input-hovered',
            ]"
          />
        </span>
        <span class="flex flex-col">
          <span>{{ option.label }}</span>
          <span v-if="option.description" class="text-body-sm text-subtlest">{{
            option.description
          }}</span>
        </span>
      </label>
    </div>
  </BFormField>
</template>
