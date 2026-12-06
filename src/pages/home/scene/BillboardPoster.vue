<script setup lang="ts">
import BillboardScreen from './BillboardScreen.vue'
import type { Creative } from './scene-data'

/**
 * A single billboard at night, as a still picture for cards and panels. Sizes in cqw so it scales
 * with whatever box holds it.
 */
defineProps<{ creative: Creative; label: string }>()
</script>

<template>
  <div class="poster" role="img" :aria-label="label" :style="{ '--glow': creative.colors.glow }">
    <span class="glow" />
    <span class="ground" />
    <span class="post post-left" />
    <span class="post post-right" />
    <div class="frame">
      <div class="face">
        <BillboardScreen :creative="creative" play-key="still" />
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Illustration palette (artwork, not UI). */
.poster {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  container-type: inline-size;
  background: linear-gradient(180deg, #0a1430 0%, #1b2450 55%, #3a3560 100%);
}
.poster > span {
  position: absolute;
}
.glow {
  inset: 0;
  background: radial-gradient(
    55% 45% at 50% 42%,
    color-mix(in srgb, var(--glow) 45%, transparent),
    transparent
  );
}
.ground {
  left: 0;
  right: 0;
  bottom: 0;
  height: 16%;
  background: #141a33;
}
.post {
  bottom: 14%;
  width: 3.5cqw;
  height: 30%;
  background: #22273d;
}
.post-left {
  left: 32%;
}
.post-right {
  right: 32%;
}
.frame {
  position: absolute;
  left: 10%;
  right: 10%;
  top: 24%;
  padding: 1.6cqw;
  border-radius: 1.4cqw;
  background: #1c1f24;
  box-shadow: 0 0 6cqw color-mix(in srgb, var(--glow) 50%, transparent);
}
.face {
  position: relative;
  aspect-ratio: 3 / 1;
  overflow: hidden;
  border-radius: 0.5cqw;
}
</style>
