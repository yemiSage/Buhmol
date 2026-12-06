<script setup lang="ts">
import BIcon from './BIcon.vue'
import { useId } from 'vue'

/**
 * A real checkbox with a label and optional second line. The tick draws itself when checked
 * (Affect UI). `indeterminate` shows a dash, for "select all" when only some rows are selected.
 */
const props = defineProps<{
  label: string
  description?: string
  error?: string
  disabled?: boolean
  indeterminate?: boolean
  value?: string
  name?: string
}>()

const model = defineModel<boolean | string[]>({ default: false })
const id = useId()
const isArray = () => Array.isArray(model.value)
const checked = () =>
  isArray() ? (model.value as string[]).includes(props.value ?? '') : (model.value as boolean)

function onChange(event: Event) {
  const next = (event.target as HTMLInputElement).checked
  if (!isArray()) model.value = next
  else {
    const list = model.value as string[]
    model.value = next ? [...list, props.value ?? ''] : list.filter((v) => v !== props.value)
  }
}
</script>

<template>
  <div class="flex flex-col gap-1">
    <label
      :class="[
        'group flex items-start gap-2 text-body',
        disabled ? 'cursor-not-allowed text-disabled' : 'cursor-pointer text-default',
      ]"
    >
      <span class="relative mt-0.5 grid size-4 shrink-0 place-items-center">
        <input
          :id="id"
          type="checkbox"
          :name="name"
          :value="value"
          :checked="checked()"
          :indeterminate="indeterminate"
          :disabled="disabled"
          :aria-invalid="error ? true : undefined"
          :aria-describedby="error ? `${id}-error` : description ? `${id}-desc` : undefined"
          class="peer absolute inset-[-6px] m-0 cursor-[inherit] opacity-0"
          @change="onChange"
        />
        <span
          :class="[
            'pointer-events-none grid size-4 place-items-center rounded-xs border-2 transition-[background-color,border-color,transform] duration-150 ease-out-practical',
            'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focused',
            'motion-safe:peer-active:scale-90',
            disabled
              ? 'border-disabled bg-disabled'
              : checked() || indeterminate
                ? 'border-brand bg-brand-bold text-inverse'
                : error
                  ? 'border-danger bg-input'
                  : 'border-input bg-input group-hover:bg-input-hovered',
          ]"
        >
          <svg
            viewBox="0 0 16 16"
            class="size-3.5"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              v-if="indeterminate"
              d="M4 8h8"
              pathLength="1"
              class="[stroke-dasharray:1] transition-[stroke-dashoffset] duration-200 ease-out-quart"
            />
            <path
              v-else
              d="M3.5 8.5l3 3 6-7"
              pathLength="1"
              :class="[
                '[stroke-dasharray:1] transition-[stroke-dashoffset] duration-250 ease-out-quart',
                checked() ? '[stroke-dashoffset:0] delay-[40ms]' : '[stroke-dashoffset:1]',
              ]"
            />
          </svg>
        </span>
      </span>
      <span class="flex min-w-0 flex-col">
        <span>{{ label }}</span>
        <span v-if="description" :id="`${id}-desc`" class="text-body-sm text-subtlest">{{
          description
        }}</span>
      </span>
    </label>
    <p
      v-if="error"
      :id="`${id}-error`"
      class="flex animate-message-in items-start gap-1 pl-6 text-body-sm text-danger"
    >
      <BIcon name="error" :size="12" variant="bold" class="mt-0.5" />
      <span>{{ error }}</span>
    </p>
  </div>
</template>
