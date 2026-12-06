<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

import { BIcon } from '@/components/ui'

import { frameTransform } from './camera'
import type { FilmFrame, HeroEngine } from './engine'
import { quadTransform } from './perspective'
import { PLATES, type Point } from './plates'
import type { BillboardCopy } from './screen-content'

/**
 * The hero film: a Lagos street photograph with the live Buhmol page playing on its billboard
 * in perspective. The camera pushes in once, then holds its final frame.
 *
 * The first photo is the poster: it paints straight away with the screen blank. The WebGL part
 * (just the page on the screen) loads once the page is idle. It only animates while on screen and
 * the tab is visible. Reduced motion gets one finished frame, and the pause button covers WCAG
 * 2.2.2. Without WebGL the photo stays, with its blank screen.
 */
const props = withDefaults(
  defineProps<{
    copy: BillboardCopy
    label: string
    /** Where the billboard sits, as a share of the frame height (leave room for text over it). */
    focus?: number
  }>(),
  { focus: 0.48 },
)

const root = useTemplateRef<HTMLElement>('root')
const stage = useTemplateRef<HTMLElement>('stage')
const canvas = useTemplateRef<HTMLCanvasElement>('canvas')

const shot = ref(0)
const ready = ref(false)
const letterboxed = ref(false)
const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const playing = ref(!reducedMotion)
const completed = ref(false)

/** The frame shown when not animating: the page fully built, on the first angle. */
const STILL_AT = 4.2
const BOX = 1000

const plate = computed(() => PLATES[shot.value]!)

/** Maps the canvas box onto the screen, nudged out a little so no white seam shows. */
const screenStyle = computed(() => {
  const corners = plate.value.screen
  const cx = corners.reduce((sum, p) => sum + p[0], 0) / 4
  const cy = corners.reduce((sum, p) => sum + p[1], 0) / 4
  const grown = corners.map(([x, y]): Point => {
    const dx = x - cx
    const dy = y - cy
    const length = Math.hypot(dx, dy)
    return [x + (dx / length) * 0.7, y + (dy / length) * 0.7]
  })
  const height = BOX / plate.value.aspect
  return {
    width: `${BOX}px`,
    height: `${height}px`,
    transform: quadTransform(BOX, height, grown),
  }
})

let engine: HeroEngine | null = null
let size = { width: 1, height: 1 }
let last: FilmFrame = { shot: 0, progress: 0 }
let visible = false
let disposed = false
let resizeObserver: ResizeObserver | undefined
let intersectionObserver: IntersectionObserver | undefined

/** Moves the camera. Called every frame, so it writes the style directly. */
function applyFrame(frame: FilmFrame) {
  last = frame
  if (frame.shot !== shot.value) shot.value = frame.shot
  const result = frameTransform(
    PLATES[frame.shot]!,
    size.width,
    size.height,
    frame.progress,
    props.focus,
  )
  if (stage.value) stage.value.style.transform = result.transform
  if (result.letterboxed !== letterboxed.value) letterboxed.value = result.letterboxed
}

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
  if (!canvas.value) return
  try {
    await Promise.all([
      document.fonts.load('600 64px "Inter Variable"'),
      document.fonts.load('700 64px "Caveat Variable"'),
    ]).catch(() => undefined)
    const { createHeroEngine } = await import('./engine')
    if (disposed || !canvas.value) return
    engine = createHeroEngine(canvas.value, props.copy, PLATES, {
      onFrame: applyFrame,
      onFirstFrame: () => (ready.value = true),
      onComplete: () => {
        completed.value = true
        playing.value = false
      },
    })
    // Dev only: lets visual checks seek the film (window.__heroFilm.renderAt(seconds)).
    if (import.meta.env.DEV) Object.assign(window, { __heroFilm: engine })
    engine.renderAt(playing.value ? 0 : STILL_AT)
    sync()
  } catch {
    // No WebGL, or the chunk failed to load: the photo stays, with its blank screen.
    engine = null
  }
}

function onVisibility() {
  sync()
}

onMounted(() => {
  const measure = () => {
    const rect = root.value!.getBoundingClientRect()
    size = { width: rect.width, height: rect.height }
    applyFrame(last)
  }
  measure()
  resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(root.value!)
  intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      visible = !!entry?.isIntersecting
      sync()
    },
    { threshold: 0.05 },
  )
  intersectionObserver.observe(root.value!)
  document.addEventListener('visibilitychange', onVisibility)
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
  <div
    ref="root"
    class="relative size-full overflow-hidden bg-[#3a2c22]"
    role="img"
    :aria-label="label"
  >
    <!-- Tall phone frames: the photo is fitted to the screen, so a blurred copy fills the rest. -->
    <img
      v-if="letterboxed"
      :src="plate.src"
      alt=""
      aria-hidden="true"
      class="absolute inset-0 size-full scale-110 object-cover opacity-80 blur-2xl"
    />

    <div
      ref="stage"
      :class="[
        'absolute top-0 left-0 origin-top-left will-change-transform',
        letterboxed && 'feather',
      ]"
      :style="{ width: `${plate.width}px`, height: `${plate.height}px` }"
    >
      <img
        v-for="(p, i) in PLATES"
        :key="p.src"
        :src="p.src"
        alt=""
        aria-hidden="true"
        :width="p.width"
        :height="p.height"
        :fetchpriority="i === 0 ? 'high' : 'low'"
        :class="['absolute inset-0 size-full max-w-none', i === shot ? 'opacity-100' : 'opacity-0']"
      />
      <div class="screen absolute top-0 left-0 origin-top-left" :style="screenStyle">
        <canvas
          ref="canvas"
          :class="[
            'block size-full transition-opacity duration-300',
            ready ? 'opacity-100' : 'opacity-0',
          ]"
        />
        <!-- The LED face in the evening light: a warm cast and the sun's side a touch brighter. -->
        <span class="led pointer-events-none absolute inset-0" />
      </div>
    </div>

    <div class="lens pointer-events-none absolute inset-0" aria-hidden="true" />

    <button
      v-if="ready && !completed"
      type="button"
      class="absolute right-3 bottom-3 z-10 flex size-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-md transition-colors hover:bg-black/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-5 sm:bottom-5"
      :aria-label="playing ? 'Pause the animation' : 'Play the animation'"
      :aria-pressed="!playing"
      @click="toggle"
    >
      <BIcon :name="playing ? 'pause' : 'play'" variant="bold" :size="16" />
    </button>
  </div>
</template>

<style scoped>
.screen {
  box-shadow: 0 0 26px 6px rgb(255 246 230 / 0.28);
}
.led {
  background:
    linear-gradient(100deg, rgb(255 236 210 / 0.08), transparent 45%),
    linear-gradient(180deg, transparent 70%, rgb(60 40 20 / 0.06));
  mix-blend-mode: multiply;
}
.led::after {
  content: '';
  position: absolute;
  inset: 0;
  background: #fffaf3;
  mix-blend-mode: multiply;
}
.feather {
  /* Letterboxed: blend the photo's edges into the blurred copy behind it, so no hard line shows. */
  mask-image: linear-gradient(180deg, transparent, black 14%, black 86%, transparent);
}
.lens {
  background: radial-gradient(130% 100% at 50% 45%, transparent 60%, rgb(30 18 8 / 0.32) 100%);
}
.lens::after {
  content: '';
  position: absolute;
  inset: 0;
  opacity: 0.05;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
</style>
