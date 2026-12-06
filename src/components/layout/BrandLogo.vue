<script setup lang="ts">
/** Joined B/L wordmark. Current colour keeps it legible on the floating photo header. */
defineProps<{ inherit?: boolean }>()
</script>

<template>
  <svg
    viewBox="0 0 94 48"
    role="img"
    aria-label="Buhmol"
    :class="['inline-block h-9 w-[4.4rem] shrink-0 align-middle', !inherit && 'text-default']"
    fill="currentColor"
  >
    <!-- The B's lower bowl meets the L's foot in one continuous silhouette. -->
    <path
      fill-rule="evenodd"
      d="M7 5h20c12 0 18 5 18 12 0 4-2 7-6 9 5 1 8 4 9 8h15V5h8v29h8v9H27C14 43 7 43 7 43V5Zm9 8v10h10c7 0 10-2 10-5s-3-5-10-5H16Zm0 17v5h12c7 0 11-1 11-5s-4-5-11-5H16v5Z"
    />
    <circle cx="87" cy="39" r="4.5" />
  </svg>
</template>
