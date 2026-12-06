<script setup lang="ts">
/**
 * Palms, street lamps and the billboard's frame. They sit in front of the lit windows, so they're
 * drawn above the window layer, with their own night shade (`shade`) in place of the scene tint.
 */
defineProps<{ shade?: boolean }>()

const palms = [
  { x: 262, scale: 1 },
  { x: 905, scale: 0.92 },
  { x: 1112, scale: 1.08 },
]
const lamps = [150, 1040]
</script>

<template>
  <svg
    :class="['structures', shade && 'shade']"
    viewBox="0 0 1200 560"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <defs v-if="!shade">
      <symbol id="scene-palm" overflow="visible">
        <path
          d="M0 0 C 2 -50, 4 -100, 8 -140"
          fill="none"
          stroke="var(--trunk, #6e5d45)"
          stroke-width="6"
          stroke-linecap="round"
        />
        <g fill="var(--frond, #4f7b50)">
          <path d="M8 -140 C 30 -150, 55 -140, 70 -118 C 50 -132, 30 -136, 8 -136 Z" />
          <path d="M8 -140 C -14 -150, -40 -142, -55 -120 C -35 -133, -15 -137, 8 -136 Z" />
          <path d="M8 -140 C 20 -165, 40 -172, 55 -168 C 38 -160, 22 -152, 8 -137 Z" />
          <path d="M8 -140 C -2 -165, -22 -175, -38 -172 C -20 -162, -6 -152, 8 -137 Z" />
          <path d="M8 -140 C 26 -132, 40 -112, 44 -92 C 34 -110, 22 -124, 8 -136 Z" />
          <path d="M8 -140 C -10 -130, -26 -112, -30 -94 C -20 -110, -6 -124, 8 -136 Z" />
        </g>
      </symbol>
    </defs>

    <use
      v-for="palm in palms"
      :key="palm.x"
      href="#scene-palm"
      :transform="`translate(${palm.x} 346) scale(${palm.scale})`"
    />
    <g v-for="x in lamps" :key="x" class="metal">
      <rect :x="x" y="214" width="5" height="132" />
      <path :d="`M${x + 3} 216 q 0 -12 22 -12 h 14 v 4 h -14 q -18 0 -18 8 z`" />
      <rect :x="x + 30" y="206" width="16" height="5" rx="2" />
    </g>
    <g class="metal">
      <rect x="452" y="258" width="22" height="86" />
      <rect x="726" y="258" width="22" height="86" />
      <rect x="440" y="340" width="46" height="6" rx="2" />
      <rect x="714" y="340" width="46" height="6" rx="2" />
      <rect x="340" y="262" width="520" height="5" />
      <rect x="318" y="58" width="564" height="204" rx="10" class="frame" />
    </g>
  </svg>
</template>

<style scoped>
.structures {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.metal {
  fill: #3a3d42;
}
.frame {
  fill: #26292d;
}
/* Same shapes in the night colour, faded in on top, so they darken with the street. */
.shade {
  --trunk: #0b1433;
  --frond: #0b1433;
  opacity: calc(var(--night, 0) * 0.5);
}
.shade .metal,
.shade .frame {
  fill: #0b1433;
}
</style>
