<script setup lang="ts">
import type { Creative } from './scene-data'

/**
 * One ad as it appears on the billboard. Sized in container units (cqw) of the screen, so it
 * scales with the scene. Its parts build in one after another, like a motion ad would.
 */
defineProps<{ creative: Creative }>()
</script>

<template>
  <div
    class="creative"
    :style="{
      '--ad-bg': creative.colors.bg,
      '--ad-fg': creative.colors.fg,
      '--ad-accent': creative.colors.accent,
    }"
  >
    <div class="copy">
      <p class="advertiser build" style="--i: 1">{{ creative.advertiser }}</p>
      <p class="headline build" style="--i: 2">{{ creative.headline }}</p>
      <p class="body build" style="--i: 3">{{ creative.body }}</p>
      <p class="cta build" style="--i: 4">{{ creative.cta }}</p>
    </div>

    <svg class="art build" style="--i: 2" viewBox="0 0 100 100" aria-hidden="true">
      <template v-if="creative.art === 'bowl'">
        <circle cx="50" cy="52" r="40" fill="var(--ad-accent)" opacity="0.25" />
        <path class="steam" d="M38 22 q-5 -7 0 -14 M50 20 q-5 -7 0 -14 M62 22 q-5 -7 0 -14" />
        <ellipse cx="50" cy="52" rx="34" ry="13" fill="#ff8a3d" />
        <circle cx="38" cy="47" r="3" fill="#7bbf5a" />
        <circle cx="58" cy="45" r="2.6" fill="#7bbf5a" />
        <circle cx="66" cy="51" r="2.2" fill="#ffd166" />
        <path d="M14 54 Q16 82 50 84 Q84 82 86 54 Z" fill="var(--ad-fg)" />
        <path d="M24 68 H76" stroke="var(--ad-bg)" stroke-width="2" opacity="0.25" />
      </template>

      <template v-else-if="creative.art === 'rings'">
        <circle class="ring" cx="50" cy="50" r="38" pathLength="100" style="--len: 78" />
        <circle class="ring" cx="50" cy="50" r="27" pathLength="100" style="--len: 62" />
        <circle class="ring" cx="50" cy="50" r="16" pathLength="100" style="--len: 90" />
      </template>

      <template v-else-if="creative.art === 'cap'">
        <circle cx="50" cy="52" r="40" fill="var(--ad-accent)" opacity="0.18" />
        <path d="M50 26 L88 42 L50 58 L12 42 Z" fill="var(--ad-fg)" />
        <path d="M28 50 V66 Q50 80 72 66 V50 L50 59 Z" fill="var(--ad-fg)" opacity="0.85" />
        <path d="M80 45 V66" stroke="var(--ad-accent)" stroke-width="3" stroke-linecap="round" />
        <circle cx="80" cy="69" r="4" fill="var(--ad-accent)" />
      </template>

      <template v-else>
        <rect x="10" y="22" width="80" height="56" rx="10" fill="var(--ad-fg)" />
        <rect
          v-for="cell in 8"
          :key="cell"
          :x="18 + ((cell - 1) % 4) * 17"
          :y="31 + Math.floor((cell - 1) / 4) * 20"
          width="13"
          height="16"
          rx="3"
          :class="cell === 3 ? 'cell-open' : 'cell'"
        />
      </template>
    </svg>
  </div>
</template>

<style scoped>
/* Illustration, not UI: sizes are relative to the screen (cqw), colours come from the ad. */
.creative {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: 1fr 30cqw;
  align-items: center;
  gap: 3cqw;
  padding: 3.5cqw 5cqw;
  background: var(--ad-bg);
  color: var(--ad-fg);
  font-family: var(--font-sans);
  overflow: hidden;
}
.copy {
  min-width: 0;
}
.advertiser {
  font-size: 1.7cqw;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.8;
}
.headline {
  margin-top: 1.2cqw;
  font-size: 4.6cqw;
  font-weight: 700;
  line-height: 1.04;
  letter-spacing: -0.02em;
}
.body {
  margin-top: 1.2cqw;
  font-size: 1.9cqw;
  line-height: 1.3;
  opacity: 0.85;
}
.cta {
  display: inline-block;
  margin-top: 2cqw;
  padding: 0.8cqw 1.8cqw;
  border-radius: 9cqw;
  background: var(--ad-accent);
  color: var(--ad-bg);
  font-size: 1.6cqw;
  font-weight: 650;
}
.art {
  width: 100%;
  height: auto;
}
.steam {
  fill: none;
  stroke: var(--ad-fg);
  stroke-width: 2.5;
  stroke-linecap: round;
  opacity: 0.6;
  animation: steam 1.6s ease-in-out infinite alternate;
}
.ring {
  fill: none;
  stroke: var(--ad-accent);
  stroke-width: 7;
  stroke-linecap: round;
  stroke-dasharray: var(--len) 100;
  transform: rotate(-90deg);
  transform-origin: 50px 50px;
  animation: draw 900ms var(--ds-easing-out-quart) 250ms both;
}
.cell {
  fill: var(--ad-bg);
  opacity: 0.3;
}
.cell-open {
  fill: var(--ad-accent);
  animation: blink 1.2s ease-in-out infinite alternate;
}

/* Build-in: each part rises in after the one before it. */
.build {
  animation: build 520ms var(--ds-easing-out-quart) calc(120ms + var(--i) * 110ms) both;
}

@keyframes build {
  from {
    opacity: 0;
    transform: translateY(1.5cqw);
  }
}
@keyframes steam {
  to {
    transform: translateY(-3px);
    opacity: 0.25;
  }
}
@keyframes draw {
  from {
    stroke-dasharray: 0 100;
  }
}
@keyframes blink {
  to {
    opacity: 0.45;
  }
}
/* Reduced motion: the ad is simply there. Paused scenes must not hold it at its first frame. */
@media (prefers-reduced-motion: reduce) {
  .build,
  .steam,
  .ring,
  .cell-open {
    animation: none;
  }
}
</style>
