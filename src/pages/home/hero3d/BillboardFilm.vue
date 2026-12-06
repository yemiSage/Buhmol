<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

import { BIcon } from '@/components/ui'

import type { HeroEngine } from './engine'
import type { BillboardCopy } from './screen-content'

/**
 * The hero film: a 3D billboard in a Lagos street, rendered live with three.js. The engine loads
 * after the page is interactive, so the text and the rest of the page never wait for it. Until the
 * first frame, a painted poster in the same light holds the space.
 *
 * It only animates while on screen and the tab is visible. Reduced motion gets one finished frame,
 * and the pause button covers WCAG 2.2.2. If WebGL isn't available, the poster stays.
 */
const props = defineProps<{ copy: BillboardCopy; label: string }>()

const root = useTemplateRef<HTMLElement>('root')
const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const ready = ref(false)
const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const playing = ref(!reducedMotion)

let engine: HeroEngine | null = null
let visible = false
let disposed = false
let resizeObserver: ResizeObserver | undefined
let intersectionObserver: IntersectionObserver | undefined

/** The frame shown when not animating: the page fully built, on the first angle. */
const STILL_AT = 4.2

function sync() {
  if (!engine) return
  if (playing.value && visible && !document.hidden) engine.start()
  else engine.stop()
}

function toggle() {
  playing.value = !playing.value
  sync()
}

async function boot() {
  if (!canvas.value || !root.value) return
  try {
    await document.fonts.load('600 64px "Inter Variable"').catch(() => undefined)
    const { createHeroEngine } = await import('./engine')
    if (disposed || !canvas.value || !root.value) return
    engine = createHeroEngine(canvas.value, props.copy, {
      onFirstFrame: () => (ready.value = true),
    })
    // Dev only: lets visual checks seek the film (window.__heroFilm.renderAt(seconds)).
    if (import.meta.env.DEV) Object.assign(window, { __heroFilm: engine })
    const { width, height } = root.value.getBoundingClientRect()
    engine.resize(width, height)
    if (!playing.value) engine.renderAt(STILL_AT)
    resizeObserver = new ResizeObserver(([entry]) => {
      if (entry) engine?.resize(entry.contentRect.width, entry.contentRect.height)
    })
    resizeObserver.observe(root.value)
    sync()
  } catch {
    // No WebGL, or the chunk failed to load: the poster stays. Nothing for the visitor to do.
    engine = null
  }
}

function onVisibility() {
  sync()
}

onMounted(() => {
  intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      visible = !!entry?.isIntersecting
      sync()
    },
    { threshold: 0.05 },
  )
  intersectionObserver.observe(root.value!)
  document.addEventListener('visibilitychange', onVisibility)
  // Let the page paint and settle first.
  const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 200))
  idle(() => void boot())
})

onBeforeUnmount(() => {
  disposed = true
  intersectionObserver?.disconnect()
  resizeObserver?.disconnect()
  document.removeEventListener('visibilitychange', onVisibility)
  engine?.dispose()
  engine = null
})
</script>

<template>
  <div ref="root" class="film relative size-full overflow-hidden bg-[#efd9c2]">
    <!-- Poster: the same golden-hour palette, so the swap to the live scene is a soft fade. -->
    <div class="poster absolute inset-0" aria-hidden="true">
      <div class="poster-board" />
    </div>
    <canvas
      ref="canvas"
      role="img"
      :aria-label="label"
      :class="[
        'absolute inset-0 size-full transition-opacity duration-700 ease-out',
        ready ? 'opacity-100' : 'opacity-0',
      ]"
    />
    <!-- Lens: a warm light leak from the sun's side, a soft vignette and a little grain. -->
    <div class="lens pointer-events-none absolute inset-0" aria-hidden="true" />

    <button
      v-if="ready"
      type="button"
      class="absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-md transition-colors hover:bg-black/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-5 sm:bottom-5"
      :aria-label="playing ? 'Pause the animation' : 'Play the animation'"
      :aria-pressed="!playing"
      @click="toggle"
    >
      <BIcon :name="playing ? 'pause' : 'play'" variant="bold" :size="16" />
    </button>
  </div>
</template>

<style scoped>
.poster {
  background:
    radial-gradient(120% 70% at 12% 0%, #fff1d9 0%, transparent 55%),
    linear-gradient(180deg, #a9c4de 0%, #f2dcc4 38%, #e6d3bd 62%, #d6c3ad 100%);
}
.poster-board {
  position: absolute;
  left: 50%;
  top: 46%;
  width: min(70%, 1100px);
  aspect-ratio: 3 / 1;
  transform: translate(-50%, -50%);
  border-radius: 6px;
  background: #f6f5f2;
  box-shadow:
    0 0 0 10px #1d1d1f,
    0 30px 60px -20px rgb(60 40 20 / 0.45);
}
.lens {
  background:
    radial-gradient(60% 55% at 0% 0%, rgb(255 214 160 / 0.32), transparent 70%),
    radial-gradient(40% 40% at 8% 18%, rgb(255 236 200 / 0.18), transparent 70%),
    radial-gradient(130% 100% at 50% 45%, transparent 62%, rgb(40 25 10 / 0.28) 100%);
  mix-blend-mode: normal;
}
.lens::after {
  content: '';
  position: absolute;
  inset: 0;
  opacity: 0.06;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
</style>
