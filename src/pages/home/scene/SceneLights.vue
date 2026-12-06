<script setup lang="ts">
import { farBuildings, HORIZON_Y, nearBuildings } from './scene-data'

/**
 * Lit windows (`part="windows"`) or street-lamp pools (`part="lamps"`), above the night tint. Each
 * fades in with --lights, which the scene clock raises at dusk.
 */
defineProps<{ part: 'windows' | 'lamps' }>()

// A fixed pseudo-random pattern, so the same windows are lit on every visit.
const lit = (seed: number) => (Math.sin(seed * 91.7) * 10_000) % 1 > 0.25

const windows = [...farBuildings, ...nearBuildings].flatMap(([x, w, h], building) => {
  const cells: { x: number; y: number }[] = []
  for (let row = 0; row < Math.floor((h - 16) / 14); row++) {
    for (let col = 0; col < Math.floor((w - 8) / 11); col++) {
      if (lit(building * 97 + row * 13 + col)) {
        cells.push({ x: x + 6 + col * 11, y: HORIZON_Y - h + 10 + row * 14 })
      }
    }
  }
  return cells
})

const lamps = [150, 1040]
</script>

<template>
  <svg class="lights" viewBox="0 0 1200 560" preserveAspectRatio="none" aria-hidden="true">
    <defs v-if="part === 'lamps'">
      <radialGradient id="scene-lamp">
        <stop offset="0" stop-color="#ffe6a8" stop-opacity="0.9" />
        <stop offset="1" stop-color="#ffe6a8" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="scene-cone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe6a8" stop-opacity="0.32" />
        <stop offset="1" stop-color="#ffe6a8" stop-opacity="0" />
      </linearGradient>
    </defs>
    <g v-if="part === 'windows'" fill="#ffd98a" opacity="0.7">
      <rect
        v-for="cell in windows"
        :key="`${cell.x}-${cell.y}`"
        :x="cell.x"
        :y="cell.y"
        width="5"
        height="6"
      />
    </g>
    <g v-for="x in part === 'lamps' ? lamps : []" :key="x">
      <path :d="`M${x + 32} 211 L${x - 20} 452 H${x + 100} Z`" fill="url(#scene-cone)" />
      <circle :cx="x + 38" cy="210" r="26" fill="url(#scene-lamp)" />
    </g>
  </svg>
</template>

<style scoped>
.lights {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: var(--lights, 0);
}
</style>
