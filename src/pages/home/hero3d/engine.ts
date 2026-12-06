import { SRGBColorSpace, WebGLRenderer } from 'three'

import type { Plate } from './plates'
import { createScreenContent, type BillboardCopy } from './screen-content'

/**
 * The hero film's clock and the WebGL renderer for what plays on the billboard. The photos and the
 * camera moves are CSS (see camera.ts); this draws the screen content and tells the component which
 * shot is on and how far into it.
 *
 * The page builds while the camera glides. Playback stops at the end and holds the final frame.
 */

export interface FilmFrame {
  shot: number
  /** 0 to 1 through the shot, for the camera move. */
  progress: number
}

export interface HeroEngine {
  start(): void
  stop(): void
  /** Draws one frame, clamped to the film duration (reduced motion, paused). */
  renderAt(seconds: number): void
  dispose(): void
}

export function createHeroEngine(
  canvas: HTMLCanvasElement,
  copy: BillboardCopy,
  plates: Plate[],
  options: {
    onFrame: (frame: FilmFrame) => void
    onFirstFrame?: () => void
    onComplete?: () => void
  },
): HeroEngine {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.setPixelRatio(1)
  renderer.outputColorSpace = SRGBColorSpace

  // Enough pixels for the screen at its largest on a 2× display, fewer on phones.
  const resolution = window.innerWidth < 700 ? 1100 : 1600
  const contents = new Map<number, ReturnType<typeof createScreenContent>>()
  const duration = plates.reduce((sum, p) => sum + p.duration, 0)

  let currentShot = -1
  let running = false
  let firstFrame = true
  let elapsed = 0
  let last = 0
  let frame = 0

  function contentFor(shot: number) {
    let content = contents.get(shot)
    if (!content) {
      content = createScreenContent(renderer, copy, plates[shot]!.aspect)
      contents.set(shot, content)
    }
    return content
  }

  function draw(seconds: number) {
    let t = Math.min(duration, Math.max(0, seconds))
    let shot = 0
    while (shot < plates.length - 1 && t >= plates[shot]!.duration) {
      t -= plates[shot]!.duration
      shot++
    }
    const plate = plates[shot]!
    if (shot !== currentShot) {
      currentShot = shot
      renderer.setSize(resolution, Math.round(resolution / plate.aspect), false)
    }
    const content = contentFor(shot)
    content.setTime(t)
    content.render()
    options.onFrame({ shot, progress: t / plate.duration })
    if (firstFrame) {
      firstFrame = false
      options.onFirstFrame?.()
    }
  }

  function tick(now: number) {
    if (!running) return
    elapsed += Math.min(0.1, (now - last) / 1000)
    last = now
    draw(elapsed)
    if (elapsed >= duration) {
      running = false
      options.onComplete?.()
      return
    }
    frame = requestAnimationFrame(tick)
  }

  return {
    start() {
      if (running || elapsed >= duration) return
      running = true
      last = performance.now()
      frame = requestAnimationFrame(tick)
    },
    stop() {
      running = false
      cancelAnimationFrame(frame)
    },
    renderAt(seconds) {
      elapsed = seconds
      draw(seconds)
    },
    dispose() {
      running = false
      cancelAnimationFrame(frame)
      contents.forEach((c) => c.dispose())
      renderer.dispose()
    },
  }
}
