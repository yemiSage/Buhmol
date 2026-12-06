<script setup lang="ts" generic="T extends string">
import BFormField from './BFormField.vue'
import BIcon from './BIcon.vue'
import { inputFrameClass } from './inputStyles'

defineOptions({ inheritAttrs: false })

/**
 * A native select in the text field's look. Native on purpose: it's accessible, fast and uses the
 * phone's own picker. Use a custom listbox (planned) only when options need icons or search.
 */
withDefaults(
  defineProps<{
    options: { value: T; label: string; disabled?: boolean }[]
    label?: string
    hint?: string
    error?: string
    placeholder?: string
    required?: boolean
    optional?: boolean
    disabled?: boolean
    hideLabel?: boolean
    size?: 'sm' | 'md'
  }>(),
  { size: 'md' },
)

const model = defineModel<T | ''>({ default: '' })
const emit = defineEmits<{ blur: [FocusEvent] }>()
</script>

<template>
  <BFormField
    v-slot="{ id, describedBy, invalid }"
    :label="label"
    :hint="hint"
    :error="error"
    :required="required"
    :optional="optional"
    :hide-label="hideLabel"
  >
    <div :class="[inputFrameClass({ invalid, disabled, size }), 'relative !pr-0']">
      <select
        :id="id"
        v-model="model"
        v-bind="$attrs"
        :required="required"
        :disabled="disabled"
        :aria-invalid="invalid || undefined"
        :aria-describedby="describedBy"
        :class="[
          'w-full min-w-0 cursor-pointer appearance-none bg-transparent py-2 pr-9 text-body outline-none disabled:cursor-not-allowed [&:focus-visible]:outline-none',
          !model && 'text-subtlest',
        ]"
        @blur="emit('blur', $event)"
      >
        <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
        <option
          v-for="option in options"
          :key="option.value"
          :value="option.value"
          :disabled="option.disabled"
        >
          {{ option.label }}
        </option>
      </select>
      <BIcon
        name="chevronDown"
        :size="12"
        class="pointer-events-none absolute right-3 text-icon-subtle"
      />
    </div>
  </BFormField>
</template>
