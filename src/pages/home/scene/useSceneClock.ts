import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'

import { loop, LOOPS_PER_HOUR, MS_PER_SCENE_HOUR, MS_PER_SLOT } from './scene-data'

const START_HOUR = 10
/** Reduced motion shows one still frame at dusk: lights on, screen glowing, sky still warm. */
const STILL_HOUR = 18.6

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const ramp = (hour: number, from: number, to: number) => clamp((hour - from) / (to - from))

/** How much of each sky and lighting state shows at a given hour, 0 to 1. */
export function lightAt(hour: number) {
  const night =
    hour >= 20 || hour < 5
      ? 1
      : hour >= 18.5
        ? ramp(hour, 18.5, 20)
        : hour < 6.5
          ? 1 - ramp(hour, 5, 6.5)
          : 0
  const dusk =
    hour >= 16.5 && hour < 18.5
      ? ramp(hour, 16.5, 18.5)
      : hour >= 18.5 && hour < 20
        ? 1 - ramp(hour, 18.5, 20)
        : hour >= 5 && hour < 6
          ? 0.6 * ramp(hour, 5, 6)
          : hour >= 6 && hour < 7.5
            ? 0.6 * (1 - ramp(hour, 6, 7.5))
            : 0
  const lights =
    hour >= 19.5 || hour < 5.5
      ? 1
      : hour >= 18
        ? ramp(hour, 18, 19.5)
        : hour < 6.5
          ? 1 - ramp(hour, 5.5, 6.5)
          : 0
  return { night, dusk, lights }
}

/**
 * Drives the hero time-lapse: the time of day, which slot of the loop is on screen, and a running
 * play count.
 *
 * Continuous values (sky, night tint, lights) are written straight to CSS custom properties on the
 * scene root every frame, so Vue doesn't re-render 60 times a second. Values the template shows
 * (clock, slot, plays) are refs that change only a few times a second.
 *
 * The clock stops when the person pauses it, when the scene scrolls out of view and when the tab
 * is hidden. With reduced motion it starts paused on a still frame.
 */
export function useSceneClock(root: Ref<HTMLElement | null>) {
  const reducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const playing = ref(!reducedMotion)
  const visible = ref(true)
  const pageVisible = ref(true)

  const slot = ref(0)
  const clock = ref('')
  const playsToday = ref(0)

  let elapsed = ((reducedMotion ? STILL_HOUR : START_HOUR) - START_HOUR) * MS_PER_SCENE_HOUR
  let frame = 0
  let last = 0

  function render() {
    const hour = (START_HOUR + elapsed / MS_PER_SCENE_HOUR) % 24
    const { night, dusk, lights } = lightAt(hour)
    const style = root.value?.style
    style?.setProperty('--night', night.toFixed(3))
    style?.setProperty('--dusk', dusk.toFixed(3))
    style?.setProperty('--lights', lights.toFixed(3))

    slot.value = Math.floor(elapsed / MS_PER_SLOT) % loop.length

    // Shown in 10-minute steps so the digits stay readable at time-lapse speed.
    const minutes = Math.floor((hour * 60) / 10) * 10
    clock.value = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
    playsToday.value = Math.floor(hour * LOOPS_PER_HOUR) * 2
  }

  function tick(now: number) {
    if (last) elapsed += Math.min(now - last, 100)
    last = now
    render()
    frame = requestAnimationFrame(tick)
  }

  function start() {
    if (frame) return
    last = 0
    frame = requestAnimationFrame(tick)
  }

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
  }

  const moving = computed(() => playing.value && visible.value && pageVisible.value)
  watch(moving, (on) => (on ? start() : stop()))

  let observer: IntersectionObserver | undefined
  const onVisibility = () => (pageVisible.value = !document.hidden)

  onMounted(() => {
    render()
    if (typeof IntersectionObserver !== 'undefined' && root.value) {
      observer = new IntersectionObserver(([entry]) => (visible.value = !!entry?.isIntersecting))
      observer.observe(root.value)
    }
    document.addEventListener('visibilitychange', onVisibility)
    if (moving.value) start()
  })

  onBeforeUnmount(() => {
    stop()
    observer?.disconnect()
    document.removeEventListener('visibilitychange', onVisibility)
  })

  return {
    playing,
    /** True while anything in the scene should move. CSS animations pause when this is false. */
    moving,
    slot,
    clock,
    playsToday,
    reducedMotion,
  }
}
