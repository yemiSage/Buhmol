<script setup lang="ts">
import AdCreative from './AdCreative.vue'
import type { Creative } from './scene-data'

/**
 * The lit face of a billboard. Fills its parent; the parent sets the size and the 3:1 shape.
 * Each new ad wipes in over the last one. `playKey` changes once per slot, so the same ad booked
 * in two slots still plays its entrance again.
 */
defineProps<{ creative: Creative; playKey: string | number }>()
</script>

<template>
  <div class="screen">
    <Transition name="ad">
      <AdCreative :key="playKey" :creative="creative" />
    </Transition>
    <!-- LED texture and a soft reflection, so it reads as a screen rather than a picture. -->
    <span class="pixels" aria-hidden="true" />
    <span class="sheen" aria-hidden="true" />
  </div>
</template>

<style scoped>
.screen {
  position: absolute;
  inset: 0;
  overflow: hidden;
  container-type: inline-size;
  background: #111214;
}
.pixels,
.sheen {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.pixels {
  background-image:
    repeating-linear-gradient(0deg, rgb(0 0 0 / 0.07) 0 1px, transparent 1px 3px),
    repeating-linear-gradient(90deg, rgb(0 0 0 / 0.05) 0 1px, transparent 1px 3px);
  mix-blend-mode: multiply;
}
.sheen {
  background: linear-gradient(160deg, rgb(255 255 255 / 0.16), transparent 38%);
}

.ad-enter-active {
  animation: wipe 560ms var(--ds-easing-out-quart) both;
  z-index: 1;
}
.ad-leave-active {
  animation: fade 560ms linear both;
}
@media (prefers-reduced-motion: reduce) {
  .ad-enter-active,
  .ad-leave-active {
    animation: none;
  }
}
@keyframes wipe {
  from {
    clip-path: inset(0 0 0 100%);
  }
  to {
    clip-path: inset(0 0 0 0);
  }
}
@keyframes fade {
  to {
    opacity: 0.6;
  }
}
</style>
