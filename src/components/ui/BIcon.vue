<script setup lang="ts">
import { computed } from 'vue'

import { iconPaths } from './icon-paths'
import { icons, type IconName } from './icons'

/**
 * The only way to render an icon. Draws Iconsax artwork from the generated icon-paths.ts, so the
 * source can change in one place.
 *
 * Decorative by default (hidden from screen readers). Pass `label` when the icon carries meaning
 * on its own, for example a status icon with no text next to it.
 */
const props = withDefaults(
  defineProps<{
    name: IconName
    /** 12 for chevrons and inline status, 16 default, 20 in larger controls, 24 for feature UI. */
    size?: 12 | 16 | 20 | 24 | 32
    /** linear for UI. bold for selected states and filled status icons. */
    variant?: 'linear' | 'bold'
    label?: string
  }>(),
  { size: 16, variant: 'linear', label: undefined },
)

const entry = computed<{ icon: keyof typeof iconPaths; rotate?: number }>(() => icons[props.name])
// Static, generated markup from our own repository, never user input, so v-html is safe here.
const markup = computed(() => iconPaths[entry.value.icon][props.variant])
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -->
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    :width="size"
    :height="size"
    class="inline-block shrink-0 align-middle"
    :style="entry.rotate ? { transform: `rotate(${entry.rotate}deg)` } : undefined"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
    v-html="markup"
  />
</template>
