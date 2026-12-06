<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'

import { BIcon } from '@/components/ui'
import { formatNumber } from '@/lib/money'

import BillboardScreen from './BillboardScreen.vue'
import { loop, SLOTS_PER_ADVERTISER } from './scene-data'
import SceneBackdrop from './SceneBackdrop.vue'
import SceneLights from './SceneLights.vue'
import ScenePeople from './ScenePeople.vue'
import SceneStructures from './SceneStructures.vue'
import SceneTraffic from './SceneTraffic.vue'
import { useSceneClock } from './useSceneClock'

/**
 * The hero time-lapse: a billboard on a Lagos road plays its loop of ads while traffic and people
 * stream past and the day turns to night. Drawn in code (SVG and CSS), so it weighs a few KB and
 * stays sharp at any size. If Buhmol films its own screens later, a video can replace the backdrop
 * layers and keep the screen and the cards on top.
 *
 * Moving content has a pause button (WCAG 2.2.2). Reduced motion shows a still frame at dusk.
 */
const root = useTemplateRef<HTMLElement>('root')
const { playing, moving, slot, clock, playsToday } = useSceneClock(root)

const creative = computed(() => loop[slot.value] ?? loop[0]!)
</script>

<template>
  <div
    ref="root"
    :class="['scene relative', !moving && 'is-paused']"
    :style="{ '--glow': creative.colors.glow }"
  >
    <div
      class="relative aspect-square overflow-hidden rounded-2xl bg-(--ds-background-accent-gray-subtlest) sm:aspect-4/3 lg:aspect-15/7"
      role="img"
      aria-label="Illustration: a digital billboard beside a busy Lagos road plays a loop of ads from different advertisers while traffic and people pass, from day into night."
    >
      <div class="stage">
        <div class="push">
          <SceneBackdrop />
          <SceneTraffic part="body" />
          <ScenePeople />
          <span class="tint-dusk" />
          <span class="tint-night" />
          <SceneLights part="windows" />
          <SceneStructures />
          <SceneStructures shade />
          <SceneLights part="lamps" />
          <SceneTraffic part="lights" />
          <span class="spill" />
          <div class="screen-slot">
            <BillboardScreen :creative="creative" :play-key="slot" />
          </div>
        </div>
      </div>

      <!-- Cards over the scene, like the stats that build in on a product reel. -->
      <div class="pointer-events-none absolute inset-0 p-3 sm:p-4" aria-hidden="true">
        <p
          class="hud inline-flex items-center gap-2 rounded-full bg-surface/90 py-1.5 pr-3 pl-2 text-body-sm font-medium text-default shadow-raised backdrop-blur-sm"
          style="--d: 0ms"
        >
          <BIcon name="location" :size="16" class="text-icon-subtle" />
          <span class="hidden sm:inline">Admiralty Way, Lekki</span>
          <span class="sm:hidden">Lekki</span>
          <span class="h-3 w-px bg-(--ds-border)" />
          <span class="tabular-nums">{{ clock }}</span>
        </p>

        <div
          class="absolute inset-x-3 bottom-3 flex items-end justify-between gap-3 sm:inset-x-4 sm:bottom-4"
        >
          <div
            class="hud w-full max-w-44 rounded-lg bg-surface/95 p-2.5 shadow-overlay backdrop-blur-sm sm:max-w-60 sm:rounded-xl sm:p-3"
            style="--d: 120ms"
          >
            <p class="text-body-sm text-subtlest">
              <span class="hidden sm:inline">Now playing · </span>Slot {{ slot + 1 }} of
              {{ loop.length }}
            </p>
            <p class="mt-0.5 truncate text-heading-xs text-default sm:text-heading-sm">
              {{ creative.advertiser }}
            </p>
            <div class="mt-2.5 flex gap-1">
              <span
                v-for="(_, index) in loop"
                :key="index"
                class="relative h-1 flex-1 overflow-hidden rounded-full bg-neutral"
              >
                <span
                  v-if="index < slot"
                  class="absolute inset-0 rounded-full bg-accent-green-bolder"
                />
                <span
                  v-else-if="index === slot"
                  :key="`fill-${slot}`"
                  class="fill absolute inset-0 rounded-full bg-accent-green-bolder"
                />
              </span>
            </div>
            <p class="mt-2 hidden text-body-sm text-subtle sm:block">15 seconds, every 2 minutes</p>
          </div>

          <div
            class="hud hidden rounded-xl bg-surface/95 p-3 text-right shadow-overlay backdrop-blur-sm md:block"
            style="--d: 240ms"
          >
            <p class="text-body-sm text-subtlest">Plays today</p>
            <p class="text-metric-md text-default tabular-nums">{{ formatNumber(playsToday) }}</p>
            <p class="text-body-sm text-subtle">
              {{ creative.advertiser }}, {{ SLOTS_PER_ADVERTISER }} slots
            </p>
          </div>
        </div>
      </div>
    </div>

    <div class="absolute top-3 right-3 flex items-center gap-2 sm:top-4 sm:right-4">
      <span
        class="hud hidden rounded-full bg-surface/90 px-2.5 py-1.5 text-body-sm font-medium text-subtle shadow-raised backdrop-blur-sm sm:inline"
        style="--d: 60ms"
        aria-hidden="true"
      >
        Time-lapse
      </span>
      <button
        type="button"
        class="hud grid size-8 place-items-center rounded-full bg-surface/90 text-icon shadow-raised backdrop-blur-sm transition-colors duration-150 hover:bg-surface"
        style="--d: 60ms"
        :aria-label="playing ? 'Pause the animation' : 'Play the animation'"
        @click="playing = !playing"
      >
        <BIcon :name="playing ? 'pause' : 'play'" variant="bold" :size="16" />
      </button>
    </div>
  </div>
</template>

<style scoped>
/*
 * Stage: a 1200 × 560 canvas (15:7) anchored to the bottom centre of the frame. On narrow frames
 * it keeps its height and crops the sides, so the billboard stays the hero. Children size
 * themselves in cqw, a percentage of the stage width.
 */
.stage {
  position: absolute;
  bottom: 0;
  left: 50%;
  height: 100%;
  aspect-ratio: 15 / 7;
  transform: translateX(-50%);
  container-type: inline-size;
}
.push {
  position: absolute;
  inset: 0;
  transform-origin: 50% 32%;
  animation: push 36s ease-in-out infinite alternate;
}
.push > span {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.tint-dusk {
  background: #f08a4b;
  opacity: calc(var(--dusk, 0) * 0.12);
}
.tint-night {
  background: #0b1433;
  opacity: calc(var(--night, 0) * 0.58);
}
.spill {
  background: radial-gradient(
    50% 60% at 50% 30%,
    color-mix(in srgb, var(--glow) 55%, transparent),
    transparent
  );
  opacity: calc(0.1 + var(--lights, 0) * 0.6);
  transition: background 600ms linear;
}
.screen-slot {
  position: absolute;
  left: 27.5%;
  top: 12.5%;
  width: 45%;
  height: 32.142857%;
  border-radius: 0.3cqw;
  overflow: hidden;
  box-shadow: 0 0 calc(0.6cqw + var(--lights, 0) * 4cqw)
    color-mix(in srgb, var(--glow) calc(25% + var(--lights, 0) * 45%), transparent);
}
.fill {
  transform-origin: left;
  animation: fill 3s linear both;
}
.hud {
  animation: hud-in 500ms var(--ds-easing-out-quart) calc(400ms + var(--d, 0ms)) both;
}
/* Pausing freezes everything in place. The cards' one-off entrance still finishes. */
.is-paused :deep(*) {
  animation-play-state: paused !important;
}
.hud {
  animation-play-state: running !important;
}

@keyframes push {
  from {
    transform: scale(1);
  }
  to {
    transform: scale(1.07);
  }
}
@keyframes fill {
  from {
    transform: scaleX(0);
  }
}
@keyframes hud-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .push,
  .fill {
    animation: none;
  }
}
</style>
