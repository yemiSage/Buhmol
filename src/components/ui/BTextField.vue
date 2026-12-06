<script setup lang="ts">
import { computed, ref } from 'vue'

import BFormField from './BFormField.vue'
import BIcon from './BIcon.vue'
import type { IconName } from './icons'
import { inputElementClass, inputFrameClass } from './inputStyles'

defineOptions({ inheritAttrs: false })

/**
 * Single-line text input with label, hint and error. Extra attributes (name, autocomplete,
 * inputmode, maxlength) go to the <input>.
 */
const props = withDefaults(
  defineProps<{
    label?: string
    hint?: string
    error?: string
    type?: 'text' | 'email' | 'password' | 'tel' | 'number' | 'search' | 'url'
    size?: 'sm' | 'md'
    required?: boolean
    optional?: boolean
    disabled?: boolean
    readonly?: boolean
    placeholder?: string
    hideLabel?: boolean
    iconBefore?: IconName
    /** Shown before the value, e.g. "₦" or "+234". */
    prefix?: string
    suffix?: string
    clearable?: boolean
  }>(),
  { type: 'text', size: 'md' },
)

const model = defineModel<string>({ default: '' })
const emit = defineEmits<{ blur: [FocusEvent] }>()
const revealed = ref(false)
const inputType = computed(() =>
  props.type === 'password' && revealed.value ? 'text' : props.type,
)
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
    <div :class="inputFrameClass({ invalid, disabled, size })">
      <BIcon v-if="iconBefore" :name="iconBefore" class="text-icon-subtle" />
      <span v-if="prefix" class="text-body text-subtlest">{{ prefix }}</span>
      <input
        :id="id"
        v-model="model"
        v-bind="$attrs"
        :type="inputType"
        :required="required"
        :disabled="disabled"
        :readonly="readonly"
        :placeholder="placeholder"
        :aria-invalid="invalid || undefined"
        :aria-describedby="describedBy"
        :class="inputElementClass"
        @blur="emit('blur', $event)"
      />
      <span v-if="suffix" class="text-body text-subtlest">{{ suffix }}</span>
      <button
        v-if="clearable && model && !disabled"
        type="button"
        class="-mr-1 grid size-6 place-items-center rounded-sm text-icon-subtlest hover:bg-neutral-subtle-hovered"
        aria-label="Clear"
        @click="model = ''"
      >
        <BIcon name="close" :size="16" />
      </button>
      <button
        v-if="type === 'password' && !disabled"
        type="button"
        class="-mr-1 grid size-7 place-items-center rounded-sm text-icon-subtle hover:bg-neutral-subtle-hovered"
        :aria-label="revealed ? 'Hide password' : 'Show password'"
        :aria-pressed="revealed"
        @click="revealed = !revealed"
      >
        <BIcon :name="revealed ? 'hide' : 'show'" :size="16" />
      </button>
    </div>
  </BFormField>
</template>
