<script setup lang="ts">
import BFormField from './BFormField.vue'
import { inputFrameClass } from './inputStyles'

defineOptions({ inheritAttrs: false })

/** Multi-line text. Grows with its content up to `maxRows`, then scrolls. */
const props = withDefaults(
  defineProps<{
    label?: string
    hint?: string
    error?: string
    required?: boolean
    optional?: boolean
    disabled?: boolean
    placeholder?: string
    rows?: number
    maxRows?: number
    maxlength?: number
  }>(),
  { rows: 3, maxRows: 10 },
)

const model = defineModel<string>({ default: '' })
const emit = defineEmits<{ blur: [FocusEvent] }>()
</script>

<template>
  <BFormField :label="label" :hint="hint" :error="error" :required="required" :optional="optional">
    <template #default="{ id, describedBy, invalid }">
      <div :class="[inputFrameClass({ invalid, disabled }), 'items-stretch']">
        <textarea
          :id="id"
          v-model="model"
          v-bind="$attrs"
          :rows="rows"
          :required="required"
          :disabled="disabled"
          :placeholder="placeholder"
          :maxlength="maxlength"
          :aria-invalid="invalid || undefined"
          :aria-describedby="describedBy"
          :style="{ maxHeight: `${props.maxRows * 1.25 + 1}rem` }"
          class="field-sizing-content w-full min-w-0 resize-y bg-transparent py-2 text-body outline-none placeholder:text-subtlest [&:focus-visible]:outline-none"
          @blur="emit('blur', $event)"
        />
      </div>
    </template>
    <template v-if="maxlength" #meta>
      <p class="text-body-sm text-subtlest tabular-nums" aria-live="polite">
        {{ model.length }} / {{ maxlength }}
      </p>
    </template>
  </BFormField>
</template>
