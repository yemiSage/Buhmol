<script setup lang="ts">
import { people, STAGE, type Person } from './scene-data'

/**
 * People on the near pavement. At time-lapse speed they blur past as soft ghosts, while one person
 * stands still, phone up, taking a picture of the billboard.
 */
const PERSON = { width: 40, height: 110 }

function moverStyle(person: Person) {
  const progress = person.offset / person.seconds
  const along = person.direction === 'right' ? progress : 1 - progress
  return {
    width: `${(PERSON.width / STAGE.width) * 100 * person.scale}cqw`,
    transform: `translateX(calc(${along.toFixed(3)} * (100cqw + 100%) - 100%))`,
    animationDuration: `${person.seconds}s`,
    animationDelay: `-${person.offset}s`,
  }
}
</script>

<template>
  <div class="people" aria-hidden="true">
    <div
      v-for="(person, index) in people"
      :key="index"
      :class="['mover', person.direction === 'right' ? 'to-right' : 'to-left']"
      :style="moverStyle(person)"
    >
      <svg
        :viewBox="`0 0 ${PERSON.width} ${PERSON.height}`"
        overflow="visible"
        :class="['ghost', person.direction === 'left' && 'mirror']"
      >
        <template v-if="person.kind === 'dress' || person.kind === 'gele'">
          <path d="M9 30 Q9 22 16 22 H24 Q31 22 31 30 L33 58 H7 Z" :fill="person.top" />
          <path d="M7 56 H33 L37 92 H3 Z" :fill="person.bottom" />
          <rect x="12" y="92" width="6" height="16" :fill="person.skin" />
          <rect x="22" y="92" width="6" height="16" :fill="person.skin" />
        </template>
        <template v-else>
          <path d="M8 30 Q8 22 16 22 H24 Q32 22 32 30 L33 62 H7 Z" :fill="person.top" />
          <path d="M8 60 H19 L18 108 H10 Z" :fill="person.bottom" />
          <path d="M21 60 H32 L30 108 H22 Z" :fill="person.bottom" />
        </template>
        <path d="M30 28 L36 52" :stroke="person.skin" stroke-width="5" stroke-linecap="round" />
        <circle cx="20" cy="12" r="8.5" :fill="person.skin" />
        <path
          v-if="person.kind === 'gele'"
          d="M9 10 Q12 -4 22 -2 Q34 0 32 10 Q26 5 20 6 Q14 5 9 10 Z"
          :fill="person.top"
        />
        <template v-if="person.kind === 'hawker'">
          <ellipse cx="20" cy="2" rx="17" ry="3.5" fill="#8a6a46" />
          <circle cx="12" cy="-2" r="3.5" fill="#e0a43a" />
          <circle cx="19" cy="-3" r="3.5" fill="#d9502a" />
          <circle cx="26" cy="-2" r="3.5" fill="#7bbf5a" />
        </template>
        <rect
          v-if="person.kind === 'backpack'"
          x="1"
          y="26"
          width="9"
          height="26"
          rx="3"
          fill="#3a3d42"
        />
      </svg>
    </div>

    <!-- The one person standing still. -->
    <div class="still" :style="{ width: `${(44 / STAGE.width) * 100}cqw` }">
      <svg viewBox="0 0 44 112" overflow="visible">
        <path d="M10 32 Q10 24 18 24 H26 Q34 24 34 32 L35 64 H9 Z" fill="#c2553a" />
        <path d="M10 62 H21 L20 110 H12 Z" fill="#2b2e33" />
        <path d="M23 62 H34 L32 110 H24 Z" fill="#2b2e33" />
        <path
          d="M31 30 L38 18 L34 8"
          fill="none"
          stroke="#5a3a29"
          stroke-width="5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <rect x="30" y="0" width="7" height="11" rx="1.5" fill="#1e1f21" />
        <circle cx="22" cy="13" r="8.5" fill="#5a3a29" />
        <path d="M14 9 Q22 1 30 9 Q22 6 14 9 Z" fill="#1e1f21" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.people {
  position: absolute;
  inset: 0;
}
.mover,
.still {
  position: absolute;
  bottom: 2%;
  left: 0;
}
.mover {
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  will-change: transform;
}
.mover svg,
.still svg {
  display: block;
  width: 100%;
  height: auto;
}
/* Long exposure: moving people are partly see-through. */
.ghost {
  opacity: 0.62;
}
.mirror {
  transform: scaleX(-1);
}
.still {
  left: 61%;
  bottom: 3%;
}
.to-right {
  animation-name: to-right;
}
.to-left {
  animation-name: to-left;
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
