<script setup lang="ts">
import { computed } from 'vue'

import { vehicleSize, type VehicleKind } from './scene-data'

/**
 * A Lagos vehicle in side view, facing right. `part="lights"` draws only its head and tail lights,
 * for the layer above the night tint, so they glow instead of dimming with the street.
 */
const props = defineProps<{ kind: VehicleKind; color: string; part: 'body' | 'lights' }>()

const size = computed(() => vehicleSize[props.kind])

/** Where the lights sit, per vehicle: [x, y] of the head lamp and the tail lamp. */
const lamps: Record<VehicleKind, { head: [number, number]; tail: [number, number] }> = {
  danfo: { head: [124, 38], tail: [5, 38] },
  sedan: { head: [94, 24], tail: [5, 24] },
  suv: { head: [97, 27], tail: [5, 27] },
  keke: { head: [55, 33], tail: [6, 33] },
  okada: { head: [46, 26], tail: [4, 30] },
  bus: { head: [224, 44], tail: [6, 44] },
}
const lamp = computed(() => lamps[props.kind])
const glass = '#2c3e50'
const tyre = '#1e1f21'
const hub = '#9aa0a6'
</script>

<template>
  <svg
    :viewBox="`0 0 ${size.width} ${size.height}`"
    overflow="visible"
    class="block h-auto w-full"
    aria-hidden="true"
  >
    <template v-if="part === 'body'">
      <template v-if="kind === 'danfo'">
        <path
          d="M6 18 Q6 8 16 8 H96 Q108 8 116 18 L126 30 Q128 33 128 38 V46 Q128 50 124 50 H8 Q4 50 4 46 V22 Z"
          :fill="color"
        />
        <rect x="4" y="34" width="124" height="4" :fill="tyre" />
        <rect x="4" y="41" width="124" height="2" :fill="tyre" opacity="0.7" />
        <g :fill="glass" opacity="0.85">
          <rect x="14" y="13" width="18" height="14" rx="2" />
          <rect x="36" y="13" width="18" height="14" rx="2" />
          <rect x="58" y="13" width="18" height="14" rx="2" />
          <rect x="80" y="13" width="16" height="14" rx="2" />
          <path d="M100 13 H108 L118 27 H100 Z" />
        </g>
        <circle cx="28" cy="50" r="7" :fill="tyre" />
        <circle cx="104" cy="50" r="7" :fill="tyre" />
        <circle cx="28" cy="50" r="3" :fill="hub" />
        <circle cx="104" cy="50" r="3" :fill="hub" />
      </template>

      <template v-else-if="kind === 'sedan'">
        <path
          d="M4 26 Q4 20 12 19 L28 17 L40 8 Q44 6 50 6 H66 Q72 6 76 10 L84 17 L92 19 Q97 20 97 26 V31 Q97 34 94 34 H7 Q4 34 4 31 Z"
          :fill="color"
        />
        <g :fill="glass" opacity="0.85">
          <path d="M42 10 H58 V17 H33 Z" />
          <path d="M61 10 H70 L77 17 H61 Z" />
        </g>
        <circle cx="24" cy="34" r="6" :fill="tyre" />
        <circle cx="78" cy="34" r="6" :fill="tyre" />
        <circle cx="24" cy="34" r="2.5" :fill="hub" />
        <circle cx="78" cy="34" r="2.5" :fill="hub" />
      </template>

      <template v-else-if="kind === 'suv'">
        <path
          d="M4 30 Q4 22 12 21 L22 20 L32 7 Q34 5 38 5 H84 Q90 5 92 9 L98 20 Q100 22 100 26 V36 Q100 39 97 39 H7 Q4 39 4 36 Z"
          :fill="color"
        />
        <g :fill="glass" opacity="0.85">
          <path d="M36 9 H58 V19 H27 Z" />
          <path d="M61 9 H86 L92 19 H61 Z" />
        </g>
        <circle cx="24" cy="39" r="7" :fill="tyre" />
        <circle cx="82" cy="39" r="7" :fill="tyre" />
        <circle cx="24" cy="39" r="3" :fill="hub" />
        <circle cx="82" cy="39" r="3" :fill="hub" />
      </template>

      <template v-else-if="kind === 'keke'">
        <path d="M8 10 Q8 4 14 4 H44 Q50 4 52 10 L56 30 H6 Z" :fill="color" />
        <path
          d="M6 30 H56 Q58 30 58 34 V40 Q58 43 55 43 H8 Q5 43 5 40 V34 Q5 30 6 30 Z"
          :fill="color"
        />
        <rect x="5" y="30" width="53" height="3" :fill="tyre" opacity="0.6" />
        <path d="M44 8 H48 L52 28 H44 Z" :fill="glass" opacity="0.85" />
        <rect x="12" y="9" width="26" height="18" rx="2" :fill="glass" opacity="0.35" />
        <circle cx="14" cy="44" r="5" :fill="tyre" />
        <circle cx="50" cy="44" r="5" :fill="tyre" />
      </template>

      <template v-else-if="kind === 'okada'">
        <circle cx="10" cy="42" r="7" fill="none" :stroke="tyre" stroke-width="3" />
        <circle cx="42" cy="42" r="7" fill="none" :stroke="tyre" stroke-width="3" />
        <path d="M10 42 L20 30 H34 L42 42" fill="none" stroke="#3a3d42" stroke-width="3" />
        <path d="M34 30 L38 20" stroke="#3a3d42" stroke-width="3" stroke-linecap="round" />
        <rect x="14" y="26" width="20" height="5" rx="2" fill="#2b2e33" />
        <!-- Rider -->
        <path d="M20 26 L24 12 Q26 8 30 9 L34 22" :fill="color" />
        <path d="M24 26 L30 36" stroke="#2b2e33" stroke-width="4" stroke-linecap="round" />
        <circle cx="28" cy="6" r="5" fill="#2b2e33" />
      </template>

      <template v-else>
        <path
          d="M4 10 Q4 4 10 4 H214 Q224 4 226 14 L228 50 Q228 56 222 56 H10 Q4 56 4 50 Z"
          :fill="color"
        />
        <rect x="4" y="40" width="224" height="4" fill="#f2c230" />
        <g :fill="glass" opacity="0.85">
          <rect
            v-for="index in 6"
            :key="index"
            :x="14 + (index - 1) * 31"
            y="12"
            width="25"
            height="20"
            rx="2"
          />
          <path d="M204 12 H214 Q220 12 222 20 L224 32 H204 Z" />
        </g>
        <circle cx="40" cy="56" r="8" :fill="tyre" />
        <circle cx="190" cy="56" r="8" :fill="tyre" />
        <circle cx="40" cy="56" r="3.5" :fill="hub" />
        <circle cx="190" cy="56" r="3.5" :fill="hub" />
      </template>
    </template>

    <template v-else>
      <!-- Headlight beam and lamp, then tail light with its time-lapse trail. -->
      <path
        :d="`M${lamp.head[0]} ${lamp.head[1] - 2} L${lamp.head[0] + 70} ${lamp.head[1] - 12} L${lamp.head[0] + 70} ${lamp.head[1] + 12} L${lamp.head[0]} ${lamp.head[1] + 2} Z`"
        fill="url(#scene-beam)"
      />
      <circle :cx="lamp.head[0]" :cy="lamp.head[1]" r="3.5" fill="#fff6d6" />
      <rect
        :x="lamp.tail[0] - 90"
        :y="lamp.tail[1] - 1.5"
        width="90"
        height="3"
        rx="1.5"
        fill="url(#scene-trail)"
      />
      <circle :cx="lamp.tail[0]" :cy="lamp.tail[1]" r="3" fill="#ff4b3e" />
    </template>
  </svg>
</template>
