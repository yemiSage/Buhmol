<script setup lang="ts">
import { farBuildings, HORIZON_Y, nearBuildings } from './scene-data'

/**
 * The back of the scene: sky, skyline and the street surface. Drawn once. Sky colour shifts with
 * the --dusk and --night properties that the scene clock sets.
 */
const dashes = Array.from({ length: 22 }, (_, index) => index * 56 + 8)
</script>

<template>
  <div class="sky" aria-hidden="true">
    <span class="sky-dusk" />
    <span class="sky-night" />
    <span class="sun" />
    <span class="moon" />
    <span class="cloud cloud-1" />
    <span class="cloud cloud-2" />
    <span class="cloud cloud-3" />
  </div>

  <svg class="layer" viewBox="0 0 1200 560" preserveAspectRatio="none" aria-hidden="true">
    <!-- Skyline: far buildings in haze, a few nearer ones at the edges. -->
    <g fill="#c4cdd3">
      <rect
        v-for="[x, w, h] in farBuildings"
        :key="`f${x}`"
        :x="x"
        :y="HORIZON_Y - h"
        :width="w"
        :height="h"
      />
      <rect x="760" :y="HORIZON_Y - 280" width="3" height="32" />
    </g>
    <g fill="#a7b3bb">
      <rect
        v-for="[x, w, h] in nearBuildings"
        :key="`n${x}`"
        :x="x"
        :y="HORIZON_Y - h"
        :width="w"
        :height="h"
      />
    </g>

    <!-- Far pavement, road, kerb and the near pavement people walk on. -->
    <rect x="0" :y="HORIZON_Y" width="1200" height="20" fill="#d6cfbf" />
    <rect x="0" y="356" width="1200" height="96" fill="#5b5f66" />
    <rect x="0" y="360" width="1200" height="2" fill="#e8e4da" opacity="0.5" />
    <rect x="0" y="446" width="1200" height="2" fill="#e8e4da" opacity="0.5" />
    <rect
      v-for="x in dashes"
      :key="x"
      :x="x"
      y="402"
      width="30"
      height="3"
      fill="#f2efe6"
      opacity="0.75"
    />
    <rect x="0" y="452" width="1200" height="7" fill="#bdb5a6" />
    <rect x="0" y="459" width="1200" height="101" fill="#e6dfd0" />
    <path d="M0 505 H1200" stroke="#d6cfbf" stroke-width="2" />
    <path
      v-for="x in 12"
      :key="`j${x}`"
      :d="`M${x * 100 - 40} 459 L${x * 100 - 52} 560`"
      stroke="#d6cfbf"
      stroke-width="2"
    />
  </svg>
</template>

<style scoped>
/* Illustration palette (artwork, not UI). Opacity follows the scene clock. */
.layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.sky {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: linear-gradient(180deg, #9ccbe6 0%, #cfe2ea 45%, #f3ead6 62%);
}
.sky > span {
  position: absolute;
}
.sky-dusk,
.sky-night {
  inset: 0;
}
.sky-dusk {
  background: linear-gradient(180deg, #4a5385 0%, #c9787a 38%, #f4b47e 62%);
  opacity: var(--dusk, 0);
}
.sky-night {
  background: linear-gradient(180deg, #0a1430 0%, #1b2450 40%, #3a3560 62%);
  opacity: var(--night, 0);
}
.sun {
  left: 74%;
  top: 38%;
  width: 14cqw;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, #ffe2a8 0 22%, rgb(255 190 120 / 0.55) 23%, transparent 68%);
  opacity: var(--dusk, 0);
}
.moon {
  left: 82%;
  top: 9%;
  width: 3cqw;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #fffbe8;
  box-shadow: 0 0 2.5cqw rgb(255 251 232 / 0.6);
  opacity: var(--night, 0);
}
.cloud {
  left: 0;
  height: 4.5cqw;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(255 255 255 / 0.85), rgb(255 255 255 / 0));
  animation: drift linear infinite;
}
.cloud-1 {
  top: 8%;
  width: 26cqw;
  animation-duration: 38s;
  animation-delay: -6s;
}
.cloud-2 {
  top: 20%;
  width: 18cqw;
  animation-duration: 29s;
  animation-delay: -19s;
  opacity: 0.8;
}
.cloud-3 {
  top: 4%;
  width: 14cqw;
  animation-duration: 46s;
  animation-delay: -31s;
  opacity: 0.6;
}
@keyframes drift {
  from {
    transform: translateX(-30cqw);
  }
  to {
    transform: translateX(110cqw);
  }
}
@media (prefers-reduced-motion: reduce) {
  .cloud {
    animation: none;
    transform: translateX(30cqw);
  }
}
</style>
