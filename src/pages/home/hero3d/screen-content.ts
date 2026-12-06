import {
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HalfFloatType,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
  WebGLRenderTarget,
  type WebGLRenderer,
  ConeGeometry,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

import { blobTexture } from './textures'

/**
 * What plays on the billboard: a Buhmol page that builds itself, the way the reference reel's
 * screen does. Rendered into a texture every frame, so it lives on the LED face in the city and
 * trees and lamps can pass in front of it.
 *
 * Layout units: the screen is 3 wide and 1 tall (1920 × 640, the screens' real ratio), origin in
 * the middle. Text is drawn once to canvases with Inter, then moved and masked on the GPU.
 */

export const SCREEN_ASPECT = 3
const PX_PER_UNIT = 800
const RT_WIDTH = 2400
const RT_HEIGHT = 800
const FONT = '"Inter Variable", Inter, ui-sans-serif, system-ui, sans-serif'

const INK = '#111111'
const MUTED = '#6f6b66'
const PAGE = '#f6f5f2'

export interface BillboardCopy {
  eyebrow: string
  lines: [string, string]
  nav: string[]
  cta: string
  stats: { label: [string, string]; value: string }[]
}

interface Element2D {
  mesh: Mesh<PlaneGeometry, MeshBasicMaterial>
  baseY: number
}

function textCanvas(
  widthUnits: number,
  heightUnits: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  const element = document.createElement('canvas')
  element.width = Math.ceil(widthUnits * PX_PER_UNIT * 1.5)
  element.height = Math.ceil(heightUnits * PX_PER_UNIT * 1.5)
  const ctx = element.getContext('2d')!
  ctx.scale(1.5, 1.5)
  draw(ctx, widthUnits * PX_PER_UNIT, heightUnits * PX_PER_UNIT)
  const texture = new CanvasTexture(element)
  texture.colorSpace = SRGBColorSpace
  texture.minFilter = LinearMipmapLinearFilter
  texture.anisotropy = 4
  return texture
}

/** A flat element of the page: a canvas on a plane, left-aligned at `x`, centred on `y`. */
function element2d(
  scene: Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  clip?: Plane,
): Element2D {
  const material = new MeshBasicMaterial({
    map: textCanvas(w, h, draw),
    transparent: true,
    depthTest: false,
    clippingPlanes: clip ? [clip] : null,
    opacity: 0,
  })
  const mesh = new Mesh(new PlaneGeometry(w, h), material)
  mesh.position.set(x + w / 2, y, 0)
  scene.add(mesh)
  return { mesh, baseY: y }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const progress = (t: number, start: number, duration: number) => clamp01((t - start) / duration)
const easeOutCubic = (v: number) => 1 - (1 - v) ** 3
const easeOutExpo = (v: number) => (v >= 1 ? 1 : 1 - 2 ** (-10 * v))
/** Overshoots and settles, for objects that drop onto the page. */
function easeOutBack(v: number) {
  const c1 = 1.5
  return 1 + (c1 + 1) * (v - 1) ** 3 + c1 * (v - 1) ** 2
}

export function createScreenContent(renderer: WebGLRenderer, copy: BillboardCopy) {
  const target = new WebGLRenderTarget(RT_WIDTH, RT_HEIGHT, {
    samples: 4,
    type: HalfFloatType,
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
  })
  target.texture.colorSpace = SRGBColorSpace
  target.texture.anisotropy = renderer.capabilities.getMaxAnisotropy()

  // ---------------------------------------------------------------- flat page (orthographic)
  const page = new Scene()
  const pageCamera = new OrthographicCamera(-1.5, 1.5, 0.5, -0.5, -10, 10)
  const background = new Mesh(
    new PlaneGeometry(3, 1),
    new MeshBasicMaterial({ color: PAGE, depthTest: false }),
  )
  page.add(background)

  const left = -1.41

  // Nav: logo, links, call to action.
  const logo = element2d(page, left, 0.405, 0.4, 0.07, (ctx, w, h) => {
    const s = h * 0.82
    ctx.fillStyle = INK
    roundRect(ctx, 0, (h - s) / 2, s, s, s * 0.24)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.beginPath()
        ctx.arc(s * (0.3 + c * 0.2), (h - s) / 2 + s * (0.3 + r * 0.2), s * 0.06, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.fillStyle = INK
    ctx.font = `700 ${h * 0.62}px ${FONT}`
    ctx.textBaseline = 'middle'
    ctx.fillText('Buhmol', s * 1.28, h / 2 + 1)
    void w
  })
  const links = element2d(page, left + 0.42, 0.405, 1.2, 0.05, (ctx, _w, h) => {
    ctx.fillStyle = '#3d3a36'
    ctx.font = `500 ${h * 0.56}px ${FONT}`
    ctx.textBaseline = 'middle'
    let x = 0
    for (const label of copy.nav) {
      ctx.fillText(label, x, h / 2)
      x += ctx.measureText(label).width + h * 1.1
    }
  })
  const cta = element2d(page, 1.41 - 0.22, 0.405, 0.22, 0.062, (ctx, w, h) => {
    ctx.fillStyle = INK
    roundRect(ctx, 0, 0, w, h, h / 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = `600 ${h * 0.4}px ${FONT}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(copy.cta, w / 2, h / 2 + 1)
  })

  const eyebrow = element2d(page, left, 0.255, 1, 0.045, (ctx, _w, h) => {
    ctx.fillStyle = MUTED
    ctx.font = `500 ${h * 0.6}px ${FONT}`
    ctx.textBaseline = 'middle'
    ctx.fillText(copy.eyebrow, 0, h / 2)
  })

  // Headline: each line slides up out of a mask, like type on a product reel.
  const lineHeight = 0.13
  const headline = copy.lines.map((text, i) => {
    const y = 0.15 - i * lineHeight
    const clip = new Plane(new Vector3(0, 1, 0), -(y - lineHeight / 2))
    const top = new Plane(new Vector3(0, -1, 0), y + lineHeight / 2)
    const el = element2d(
      page,
      left,
      y,
      1.6,
      lineHeight,
      (ctx, _w, h) => {
        ctx.fillStyle = INK
        ctx.font = `620 ${h * 0.8}px ${FONT}`
        ctx.textBaseline = 'middle'
        ctx.letterSpacing = `${-h * 0.025}px`
        ctx.fillText(text, -2, h / 2 + h * 0.04)
      },
      clip,
    )
    el.mesh.material.clippingPlanes = [clip, top]
    return el
  })

  // Stats: four cards across the bottom.
  const gap = 0.03
  const cardW = (2.82 - gap * 3) / 4
  const cardH = 0.17
  const cards = copy.stats.map((stat, i) =>
    element2d(page, left + i * (cardW + gap), -0.335, cardW, cardH, (ctx, w, h) => {
      ctx.fillStyle = '#ffffff'
      roundRect(ctx, 0, 0, w, h, h * 0.16)
      ctx.fill()
      ctx.strokeStyle = 'rgba(17,17,17,0.06)'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fillStyle = MUTED
      ctx.font = `500 ${h * 0.16}px ${FONT}`
      ctx.textBaseline = 'middle'
      ctx.fillText(stat.label[0], h * 0.2, h * 0.4)
      ctx.fillText(stat.label[1], h * 0.2, h * 0.62)
      ctx.fillStyle = INK
      ctx.font = `600 ${h * 0.34}px ${FONT}`
      ctx.textAlign = 'right'
      ctx.letterSpacing = `${-h * 0.008}px`
      ctx.fillText(stat.value, w - h * 0.22, h / 2 + 2)
    }),
  )

  // Soft contact shadows for the 3D objects, drawn on the page itself.
  const blob = blobTexture()
  const shadows = [
    { x: 0.78, y: -0.17, w: 0.6, h: 0.09 },
    { x: 0.32, y: -0.16, w: 0.2, h: 0.04 },
    { x: 1.2, y: -0.15, w: 0.18, h: 0.035 },
  ].map((s) => {
    const mesh = new Mesh(
      new PlaneGeometry(s.w, s.h),
      new MeshBasicMaterial({ map: blob, transparent: true, depthTest: false, opacity: 0 }),
    )
    mesh.position.set(s.x, s.y, 0)
    page.add(mesh)
    return mesh
  })

  // ---------------------------------------------------------------- 3D objects (perspective)
  const objects = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  objects.environment = pmrem.fromScene(room, 0.04).texture
  room.dispose()
  pmrem.dispose()
  const key = new DirectionalLight('#fff3e0', 2.2)
  key.position.set(-3, 5, 4)
  objects.add(key)

  // The camera frames a 3 × 1 slice at z = 0 exactly, so page units and object units match.
  const objectCamera = new PerspectiveCamera(24, SCREEN_ASPECT, 0.1, 50)
  objectCamera.position.set(0, 0, 0.5 / Math.tan((24 / 2) * (Math.PI / 180)))

  const clay = new MeshPhysicalMaterial({
    color: '#e4e2ee',
    roughness: 0.42,
    clearcoat: 0.6,
    clearcoatRoughness: 0.25,
  })
  const gold = new MeshStandardMaterial({ color: '#e7c27a', metalness: 1, roughness: 0.22 })
  const goldFace = new MeshStandardMaterial({
    color: '#f0cf8a',
    metalness: 1,
    roughness: 0.28,
    map: textCanvas(0.5, 0.5, (ctx, w, h) => {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = '#c9a259'
      ctx.lineWidth = w * 0.035
      ctx.beginPath()
      ctx.arc(w / 2, h / 2, w * 0.4, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = '#b88f45'
      ctx.font = `700 ${h * 0.46}px ${FONT}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('₦', w / 2, h / 2 + h * 0.03)
    }),
  })

  // Location pin: a rounded head with a ring cut-out look, and a point.
  const pin = new Group()
  const head = new Mesh(new SphereGeometry(0.15, 48, 32), clay)
  head.scale.set(1, 1, 0.82)
  const point = new Mesh(new ConeGeometry(0.105, 0.2, 48, 1, true), clay)
  point.rotation.x = Math.PI
  point.position.y = -0.135
  const hole = new Mesh(new TorusGeometry(0.052, 0.018, 16, 48), gold)
  hole.position.z = 0.11
  pin.add(head, point, hole)
  objects.add(pin)

  const makeCoin = (radius: number) => {
    const coin = new Mesh(new CylinderGeometry(radius, radius, radius * 0.16, 64), [
      gold,
      goldFace,
      goldFace,
    ])
    coin.rotation.x = Math.PI / 2
    const holder = new Group()
    holder.add(coin)
    objects.add(holder)
    return holder
  }
  const coin = makeCoin(0.11)
  const smallCoins = [makeCoin(0.05), makeCoin(0.045)]

  /** Sets every element for `t` seconds into the build. Past ~2 s only the idle motion changes. */
  function setTime(t: number) {
    const fade = (el: Element2D, start: number, rise = 0.025) => {
      const p = easeOutCubic(progress(t, start, 0.55))
      el.mesh.material.opacity = p
      el.mesh.position.y = el.baseY - rise * (1 - p)
    }
    fade(logo, 0.2, 0)
    fade(links, 0.3, 0)
    fade(cta, 0.38, 0)
    fade(eyebrow, 0.55)
    headline.forEach((line, i) => {
      const p = easeOutExpo(progress(t, 0.6 + i * 0.12, 0.9))
      line.mesh.material.opacity = 1
      line.mesh.position.y = line.baseY - lineHeight * (1 - p)
    })
    cards.forEach((card, i) => fade(card, 1.0 + i * 0.08, 0.06))

    // Objects drop in from above with a little overshoot, then float.
    const drop = (start: number) => easeOutBack(progress(t, start, 0.9))
    const idle = Math.max(0, t - 1.4)
    const pinIn = drop(0.45)
    pin.position.set(0.78, 0.02 + (1 - pinIn) * 0.3 + Math.sin(idle * 1.4) * 0.012, 0)
    pin.scale.setScalar(0.4 + 0.6 * Math.min(1, pinIn))
    pin.rotation.set(0.12, -0.5 + (1 - pinIn) * 1.4 + Math.sin(idle * 0.7) * 0.18, -0.08)
    pin.visible = t > 0.45

    const coinIn = drop(0.7)
    coin.position.set(1.02, 0.11 + (1 - coinIn) * 0.3 + Math.sin(idle * 1.7 + 1) * 0.015, 0.12)
    coin.scale.setScalar(0.4 + 0.6 * Math.min(1, coinIn))
    coin.rotation.set(0.2, (1 - coinIn) * 5 + idle * 0.9, 0.35)
    coin.visible = t > 0.7

    smallCoins.forEach((c, i) => {
      const p = drop(0.85 + i * 0.12)
      c.position.set(i ? 1.2 : 0.32, -0.12 + (1 - p) * 0.25, 0.05)
      c.scale.setScalar(0.4 + 0.6 * Math.min(1, p))
      c.rotation.set(1.1 + i * 0.3, i ? -0.6 : 0.5, i ? 0.3 : -0.4)
      c.visible = t > 0.85 + i * 0.12
    })
    shadows.forEach((s, i) => {
      s.material.opacity = 0.9 * easeOutCubic(progress(t, [0.9, 1.1, 1.2][i]!, 0.5))
    })
  }

  function render() {
    const previous = renderer.getRenderTarget()
    const autoClear = renderer.autoClear
    const clipping = renderer.localClippingEnabled
    renderer.localClippingEnabled = true
    renderer.setRenderTarget(target)
    renderer.autoClear = true
    renderer.render(page, pageCamera)
    renderer.autoClear = false
    renderer.clearDepth()
    renderer.render(objects, objectCamera)
    renderer.autoClear = autoClear
    renderer.localClippingEnabled = clipping
    renderer.setRenderTarget(previous)
  }

  function dispose() {
    target.dispose()
    for (const scene of [page, objects]) {
      scene.traverse((node) => {
        if (node instanceof Mesh) {
          node.geometry.dispose()
          const materials = Array.isArray(node.material) ? node.material : [node.material]
          for (const material of materials) {
            material.map?.dispose()
            material.dispose()
          }
        }
      })
    }
    objects.environment?.dispose()
    blob.dispose()
  }

  return { texture: target.texture, setTime, render, dispose }
}
