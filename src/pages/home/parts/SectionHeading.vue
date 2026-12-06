<script setup lang="ts">
/**
 * Section opener: a small label and heading on the left, the explanation and a link on the right.
 * Stacks on phones. Pass `id` so the section can point `aria-labelledby` at the heading.
 */
withDefaults(defineProps<{ id: string; eyebrow: string; title: string; centered?: boolean }>(), {
  centered: false,
})
</script>

<template>
  <div
    :class="
      centered
        ? 'mx-auto flex max-w-2xl flex-col items-center text-center'
        : 'grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-16'
    "
  >
    <div>
      <p
        :class="[
          'flex items-center gap-2 text-body-sm font-semibold text-accent-green',
          centered && 'justify-center',
        ]"
      >
        <span class="size-1.5 rounded-full bg-current" aria-hidden="true" />
        {{ eyebrow }}
      </p>
      <h2 :id="id" class="mt-3 text-heading-xxl text-balance text-default lg:text-display-md">
        {{ title }}
      </h2>
    </div>
    <div v-if="$slots.default || $slots.action" :class="centered ? 'mt-4' : 'lg:pb-1'">
      <p class="max-w-lg text-body-lg text-pretty text-subtle">
        <slot />
      </p>
      <div v-if="$slots.action" class="mt-4">
        <slot name="action" />
      </div>
    </div>
  </div>
</template>
