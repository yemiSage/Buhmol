<script setup lang="ts">
import { computed } from 'vue'

/** A count next to a label, such as "Review queue 12". Shows 99+ past 99. */
const props = withDefaults(
  defineProps<{ value: number; max?: number; appearance?: 'default' | 'primary' | 'important' }>(),
  { max: 99, appearance: 'default' },
)

const text = computed(() => (props.value > props.max ? `${props.max}+` : String(props.value)))
const appearanceClass = {
  default: 'bg-neutral text-default',
  primary: 'bg-brand-bold text-inverse',
  important: 'bg-danger-bold text-inverse',
}
</script>

<template>
  <span
    :class="[
      'inline-flex h-4 min-w-6 items-center justify-center rounded-full px-1.5 text-body-sm font-medium tabular-nums',
      appearanceClass[appearance],
    ]"
  >
    {{ text }}
  </span>
</template>
