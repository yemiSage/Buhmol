<script setup lang="ts">
import { LANE_SECONDS, STAGE, vehicles, vehicleSize, type Vehicle } from './scene-data'
import VehicleShape from './VehicleShape.vue'

/**
 * Two lanes of traffic at time-lapse speed. Rendered twice by the scene: once for the vehicles,
 * below the night tint, and once with `part="lights"` above it. Both copies use the same timing,
 * so the lights stay on their vehicles.
 */
defineProps<{ part: 'body' | 'lights' }>()

// Far lane first, so nearer vehicles paint over it.
const ordered = [
  ...vehicles.filter((vehicle) => vehicle.lane === 'far'),
  ...vehicles.filter((vehicle) => vehicle.lane === 'near'),
]

const lanes = {
  // Bottom edge of each lane, as a share of the stage height, and how big vehicles look there.
  near: { bottom: ((STAGE.height - 448) / STAGE.height) * 100, scale: 1 },
  far: { bottom: ((STAGE.height - 399) / STAGE.height) * 100, scale: 0.8 },
}

function moverStyle(vehicle: Vehicle) {
  const lane = lanes[vehicle.lane]
  const seconds = LANE_SECONDS[vehicle.lane]
  const progress = vehicle.offset / seconds
  const width = (vehicleSize[vehicle.kind].width / STAGE.width) * 100 * lane.scale
  // Resting position matches the animation at its starting point, for reduced motion and pauses.
  const along = vehicle.lane === 'near' ? progress : 1 - progress
  return {
    bottom: `${lane.bottom}%`,
    width: `${width}cqw`,
    transform: `translateX(calc(${along.toFixed(3)} * (100cqw + 100%) - 100%))`,
    animationDuration: `${seconds}s`,
    animationDelay: `-${vehicle.offset}s`,
  }
}
</script>

<template>
  <div :class="['traffic', part === 'lights' && 'lit']" aria-hidden="true">
    <svg v-if="part === 'lights'" width="0" height="0" class="absolute">
      <defs>
        <linearGradient id="scene-beam" x1="0" x2="1">
          <stop offset="0" stop-color="#fff3c4" stop-opacity="0.7" />
          <stop offset="1" stop-color="#fff3c4" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="scene-trail" x1="0" x2="1">
          <stop offset="0" stop-color="#ff4b3e" stop-opacity="0" />
          <stop offset="1" stop-color="#ff4b3e" stop-opacity="0.75" />
        </linearGradient>
      </defs>
    </svg>

    <div
      v-for="(vehicle, index) in ordered"
      :key="index"
      :class="['mover', vehicle.lane === 'near' ? 'to-right' : 'to-left']"
      :style="moverStyle(vehicle)"
    >
      <div :class="vehicle.lane === 'far' && 'mirror'">
        <VehicleShape :kind="vehicle.kind" :color="vehicle.color" :part="part" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.traffic {
  position: absolute;
  inset: 0;
}
.lit {
  opacity: var(--lights, 0);
}
.mover {
  position: absolute;
  left: 0;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  will-change: transform;
}
.to-right {
  animation-name: to-right;
}
.to-left {
  animation-name: to-left;
}
.mirror {
  transform: scaleX(-1);
}
@keyframes to-right {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(100cqw);
  }
}
@keyframes to-left {
  from {
    transform: translateX(100cqw);
  }
  to {
    transform: translateX(-100%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .mover {
    animation: none;
    will-change: auto;
  }
}
</style>
