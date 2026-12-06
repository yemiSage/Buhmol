import {
  Color,
  DirectionalLight,
  Fog,
  HalfFloatType,
  HemisphereLight,
  MathUtils,
  Mesh,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'

import { buildCity, SCREEN, SUN_DIRECTION } from './city'
import { createScreenContent, type BillboardCopy } from './screen-content'

/**
 * The hero film: a billboard in the city, filmed in two shots like a product reel. Each shot cuts
 * in on a blank screen, the page builds itself while the camera glides, then it cuts to the next
 * angle and builds again.
 */

interface Shot {
  duration: number
  /** Camera position and look-at target at the start and end of the shot. */
  from: [Vector3, Vector3]
  to: [Vector3, Vector3]
  /** Horizontal field of view in degrees, kept for every aspect ratio. */
  hFov: number
}

const v = (x: number, y: number, z: number) => new Vector3(x, y, z)
const screenCenter = (dx = 0, dy = 0) => v(dx, SCREEN.centerY + dy, 0)

const SHOTS: Shot[] = [
  {
    // Square on, eye level, a slow push in with a drift to the right.
    duration: 6.5,
    from: [v(-1.6, 1.7, 25), screenCenter(-0.5, 0.9)],
    to: [v(0.9, 1.8, 21.5), screenCenter(0.3, 0.8)],
    hFov: 56,
  },
  {
    // Low and to the left, the screen raking away to the right, a hedge in the foreground.
    duration: 6.5,
    from: [v(-12.5, 1.3, 13.5), screenCenter(1.4, 0.5)],
    to: [v(-10.6, 1.35, 11.6), screenCenter(0.8, 0.45)],
    hFov: 60,
  },
]
const LOOP_SECONDS = SHOTS.reduce((sum, s) => sum + s.duration, 0)

const easeInOutSine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2

export interface HeroEngine {
  start(): void
  stop(): void
  resize(width: number, height: number): void
  /** Draws one frame `seconds` into the loop and stops there (reduced motion, poster). */
  renderAt(seconds: number): void
  dispose(): void
}

export function createHeroEngine(
  canvas: HTMLCanvasElement,
  copy: BillboardCopy,
  options: { onFirstFrame?: () => void } = {},
): HeroEngine {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700
  const renderer = new WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  scene.background = new Color('#f2dcc4')
  scene.fog = new Fog('#efd9c2', 45, 170)

  const content = createScreenContent(renderer, copy)
  const { textures } = buildCity(scene, content.texture)

  // Golden-hour sun from the front left: long shadows of the palms rake across the facade.
  const sun = new DirectionalLight('#ffe0b8', 4)
  sun.position.copy(SUN_DIRECTION).multiplyScalar(60)
  sun.target.position.set(0, 4, 0)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  const cam = sun.shadow.camera
  cam.left = -30
  cam.right = 30
  cam.top = 26
  cam.bottom = -16
  cam.near = 10
  cam.far = 140
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.04
  sun.shadow.radius = 3
  scene.add(sun, sun.target)
  scene.add(new HemisphereLight('#cfe0f0', '#c9a27e', 0.95))

  // Reflections in the glass come from the scene's own sky, so they match the light.
  const pmrem = new PMREMGenerator(renderer)
  const skyOnly = new Scene()
  const sky = scene.children.find((c) => c instanceof Mesh && c.geometry.type === 'SphereGeometry')
  if (sky) skyOnly.add(sky.clone())
  scene.environment = pmrem.fromScene(skyOnly, 0).texture
  scene.environmentIntensity = 0.55
  pmrem.dispose()

  const camera = new PerspectiveCamera(50, 16 / 9, 0.1, 600)
  const target = new WebGLRenderTarget(1, 1, { samples: 4, type: HalfFloatType })
  const composer = new EffectComposer(renderer, target)
  composer.addPass(new RenderPass(scene, camera))
  // Ambient occlusion grounds everything: corners, ledges, the screen's cabinet on the wall.
  const ao = small ? null : new GTAOPass(scene, camera, 1, 1)
  if (ao) {
    ao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.4, thickness: 1.5, scale: 1.1 })
    ao.blendIntensity = 0.85
    composer.addPass(ao)
  }
  const bloom = new UnrealBloomPass(new Vector2(256, 256), 0.12, 0.5, 1.05)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())

  let width = 1
  let height = 1
  let frame = 0
  let running = false
  let elapsed = 0
  let last = 0
  let firstFrame = true
  const lookAt = new Vector3()

  function place(seconds: number) {
    let t = ((seconds % LOOP_SECONDS) + LOOP_SECONDS) % LOOP_SECONDS
    let shot = SHOTS[0]!
    for (const s of SHOTS) {
      shot = s
      if (t < s.duration) break
      t -= s.duration
    }
    const k = easeInOutSine(Math.min(1, t / shot.duration))
    camera.position.lerpVectors(shot.from[0], shot.to[0], k)
    lookAt.lerpVectors(shot.from[1], shot.to[1], k)
    camera.lookAt(lookAt)
    const aspect = width / height
    // Narrow frames: move in so the screen still spans most of the width, and cap the vertical
    // angle so phones don't get a fisheye.
    const closer = Math.max(0.6, Math.min(1, aspect / 1.5))
    if (closer < 1) camera.position.sub(lookAt).multiplyScalar(closer).add(lookAt)
    const hFov = MathUtils.degToRad(shot.hFov)
    camera.fov = Math.min(68, MathUtils.radToDeg(2 * Math.atan(Math.tan(hFov / 2) / aspect)))
    camera.updateProjectionMatrix()
    content.setTime(t)
  }

  function draw(seconds: number) {
    place(seconds)
    content.render()
    composer.render()
    if (firstFrame) {
      firstFrame = false
      options.onFirstFrame?.()
    }
  }

  function tick(now: number) {
    if (!running) return
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    elapsed += dt
    draw(elapsed)
    frame = requestAnimationFrame(tick)
  }

  return {
    start() {
      if (running) return
      running = true
      last = performance.now()
      frame = requestAnimationFrame(tick)
    },
    stop() {
      running = false
      cancelAnimationFrame(frame)
    },
    resize(w, h) {
      width = Math.max(1, w)
      height = Math.max(1, h)
      renderer.setSize(width, height, false)
      composer.setSize(width, height)
      bloom.resolution.set(width / 2, height / 2)
      if (!running) draw(elapsed)
    },
    renderAt(seconds) {
      elapsed = seconds
      draw(seconds)
    },
    dispose() {
      running = false
      cancelAnimationFrame(frame)
      content.dispose()
      textures.forEach((t) => t.dispose())
      scene.traverse((node) => {
        if (node instanceof Mesh) {
          node.geometry.dispose()
          const materials = Array.isArray(node.material) ? node.material : [node.material]
          materials.forEach((m) => m.dispose())
        }
      })
      scene.environment?.dispose()
      composer.dispose()
      target.dispose()
      renderer.dispose()
    },
  }
}
