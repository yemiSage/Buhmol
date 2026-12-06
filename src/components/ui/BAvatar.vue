<script setup lang="ts">
import { computed, ref } from 'vue'

/**
 * A person (circle) or a company (rounded square). Falls back to initials when there's no image or
 * it fails to load.
 */
const props = withDefaults(
  defineProps<{
    name: string
    src?: string
    size?: 24 | 32 | 40 | 48
    kind?: 'person' | 'company'
  }>(),
  { src: undefined, size: 32, kind: 'person' },
)

const failed = ref(false)
const initials = computed(() =>
  props.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join(''),
)
</script>

<template>
  <span
    :class="[
      'inline-grid shrink-0 place-items-center overflow-hidden bg-neutral font-semibold text-subtle select-none',
      kind === 'person' ? 'rounded-full' : 'rounded-md',
      size <= 24 ? 'text-[0.625rem]' : size <= 32 ? 'text-body-sm' : 'text-body',
    ]"
    :style="{ width: `${size}px`, height: `${size}px` }"
    role="img"
    :aria-label="name"
  >
    <img
      v-if="src && !failed"
      :src="src"
      alt=""
      class="size-full object-cover"
      @error="failed = true"
    />
    <span v-else aria-hidden="true">{{ initials }}</span>
  </span>
</template>
