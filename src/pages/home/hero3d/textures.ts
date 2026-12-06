import {
  CanvasTexture,
  ClampToEdgeWrapping,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  SRGBColorSpace,
  type Texture,
} from 'three'

/**
 * Procedural textures, drawn once on a 2D canvas. No image downloads: the whole city is generated
 * in the browser, so the hero costs code, not megabytes.
 */

/** Small deterministic PRNG, so every visit draws the same city. */
export function createRandom(seed: number) {
  let state = seed
  return () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function canvas(width: number, height: number) {
  const element = document.createElement('canvas')
  element.width = width
  element.height = height
  const ctx = element.getContext('2d')!
  return { element, ctx }
}

function finish(element: HTMLCanvasElement, repeat = true, color = true): Texture {
  const texture = new CanvasTexture(element)
  if (color) texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = repeat ? RepeatWrapping : ClampToEdgeWrapping
  texture.minFilter = LinearMipmapLinearFilter
  texture.anisotropy = 8
  return texture
}

/** Fine speckle, so flat surfaces read as plaster, stone or asphalt instead of plastic. */
function speckle(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  amount: number,
  alpha: number,
  seed: number,
) {
  const random = createRandom(seed)
  for (let i = 0; i < amount; i++) {
    const shade = random() > 0.5 ? 255 : 0
    ctx.fillStyle = `rgba(${shade},${shade},${shade},${random() * alpha})`
    const size = random() * 2 + 0.5
    ctx.fillRect(random() * w, random() * h, size, size)
  }
}

/** Warm render plaster with soft blotches and faint panel joints. */
export function plasterTexture(base = '#e8dccb', seed = 3) {
  const { element, ctx } = canvas(512, 512)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 512, 512)
  const random = createRandom(seed)
  for (let i = 0; i < 40; i++) {
    const x = random() * 512
    const y = random() * 512
    const r = 40 + random() * 120
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    const dark = random() > 0.5
    g.addColorStop(0, dark ? 'rgba(80,60,40,0.06)' : 'rgba(255,250,240,0.08)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 512, 512)
  }
  speckle(ctx, 512, 512, 9000, 0.06, seed + 1)
  ctx.fillStyle = 'rgba(60,45,30,0.12)'
  ctx.fillRect(0, 255, 512, 2)
  ctx.fillRect(255, 0, 2, 512)
  return finish(element)
}

/**
 * Office windows: one bay per tile, a mullion frame, glass that reflects the sky (lighter at the
 * top), and a random blind or lit interior so the grid never repeats visibly.
 */
export function windowTexture(options: {
  frame: string
  wall: string
  glassTop: string
  glassBottom: string
  cols: number
  rows: number
  seed: number
  inset?: number
}) {
  const { cols, rows, seed } = options
  const cell = 128
  const { element, ctx } = canvas(cols * cell, rows * cell)
  const random = createRandom(seed)
  ctx.fillStyle = options.wall
  ctx.fillRect(0, 0, element.width, element.height)
  speckle(ctx, element.width, element.height, 4000, 0.05, seed)
  const inset = options.inset ?? 18
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cell + inset
      const y = r * cell + inset
      const w = cell - inset * 2
      const h = cell - inset * 1.6
      // Reveal shadow: the recess reads as depth.
      ctx.fillStyle = 'rgba(40,30,20,0.22)'
      ctx.fillRect(x - 2, y - 2, w + 4, h + 5)
      const glass = ctx.createLinearGradient(x, y, x + w * 0.4, y + h)
      glass.addColorStop(0, options.glassTop)
      glass.addColorStop(1, options.glassBottom)
      ctx.fillStyle = glass
      ctx.fillRect(x, y, w, h)
      const roll = random()
      if (roll < 0.12) {
        // Blinds part way down.
        ctx.fillStyle = 'rgba(236,228,214,0.55)'
        ctx.fillRect(x, y, w, h * (0.2 + random() * 0.6))
      } else if (roll < 0.17) {
        ctx.fillStyle = 'rgba(255,214,150,0.3)'
        ctx.fillRect(x, y, w, h)
      }
      // Sky reflection streak.
      ctx.fillStyle = 'rgba(255,255,255,0.18)'
      ctx.beginPath()
      ctx.moveTo(x + w * 0.15, y + h)
      ctx.lineTo(x + w * 0.45, y)
      ctx.lineTo(x + w * 0.6, y)
      ctx.lineTo(x + w * 0.3, y + h)
      ctx.fill()
      ctx.fillStyle = options.frame
      ctx.fillRect(x + w / 2 - 1, y, 2, h)
      ctx.fillRect(x, y + h * 0.62, w, 2)
      ctx.strokeStyle = options.frame
      ctx.lineWidth = 3
      ctx.strokeRect(x, y, w, h)
      // Sill catches the light.
      ctx.fillStyle = 'rgba(255,248,236,0.7)'
      ctx.fillRect(x - 4, y + h + 2, w + 8, 4)
    }
  }
  return finish(element)
}

/** Curtain wall for distant towers: tall glass with thin mullions and spandrel bands. */
export function curtainWallTexture(seed: number, tint: [string, string]) {
  const { element, ctx } = canvas(256, 512)
  const g = ctx.createLinearGradient(0, 0, 0, 512)
  g.addColorStop(0, tint[0])
  g.addColorStop(1, tint[1])
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 512)
  const random = createRandom(seed)
  for (let y = 0; y < 512; y += 32) {
    ctx.fillStyle = 'rgba(30,40,50,0.35)'
    ctx.fillRect(0, y, 256, 5)
    for (let x = 0; x < 256; x += 32) {
      if (random() < 0.18) {
        ctx.fillStyle = `rgba(255,236,200,${0.15 + random() * 0.2})`
        ctx.fillRect(x + 2, y + 6, 28, 24)
      }
    }
  }
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = 'rgba(30,40,50,0.4)'
    ctx.fillRect(x, 0, 3, 512)
  }
  return finish(element)
}

/** Light stone paving in a running bond, with joints and a little weathering. */
export function pavingTexture() {
  const { element, ctx } = canvas(512, 512)
  ctx.fillStyle = '#d9cdbb'
  ctx.fillRect(0, 0, 512, 512)
  const random = createRandom(11)
  const tile = 64
  for (let y = 0; y < 512; y += tile) {
    const offset = (y / tile) % 2 ? tile / 2 : 0
    for (let x = -tile; x < 512; x += tile * 2) {
      const shade = 200 + Math.floor(random() * 26)
      ctx.fillStyle = `rgb(${shade + 18},${shade + 8},${shade - 8})`
      ctx.fillRect(x + offset + 2, y + 2, tile * 2 - 4, tile - 4)
    }
  }
  speckle(ctx, 512, 512, 12000, 0.08, 12)
  return finish(element)
}

export function asphaltTexture() {
  const { element, ctx } = canvas(256, 256)
  ctx.fillStyle = '#5a5651'
  ctx.fillRect(0, 0, 256, 256)
  speckle(ctx, 256, 256, 9000, 0.25, 21)
  return finish(element)
}

/** Ring scars on a palm trunk, wrapping around the tube. */
export function trunkTexture() {
  const { element, ctx } = canvas(64, 256)
  ctx.fillStyle = '#8a7158'
  ctx.fillRect(0, 0, 64, 256)
  for (let y = 0; y < 256; y += 10) {
    ctx.fillStyle = 'rgba(60,45,30,0.55)'
    ctx.fillRect(0, y, 64, 3)
    ctx.fillStyle = 'rgba(200,175,140,0.35)'
    ctx.fillRect(0, y + 3, 64, 2)
  }
  speckle(ctx, 64, 256, 1500, 0.2, 31)
  return finish(element)
}

/**
 * One palm frond seen flat: a rachis down the middle and leaflets that taper to the tip. Drawn
 * with alpha, so the shadow it casts on the facade has real leaf gaps.
 */
export function frondTexture() {
  const { element, ctx } = canvas(512, 128)
  ctx.clearRect(0, 0, 512, 128)
  const random = createRandom(41)
  for (let i = 0; i < 64; i++) {
    const t = i / 64
    const x = 20 + t * 470
    const length = Math.sin(Math.min(1, t * 1.15) * Math.PI) * 58 + 6
    for (const side of [-1, 1]) {
      const hue = 95 + random() * 20
      const light = 26 + random() * 14
      ctx.strokeStyle = `hsl(${hue} 45% ${light}%)`
      ctx.lineWidth = 9 - t * 5
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(x, 64)
      ctx.quadraticCurveTo(x + 18, 64 + side * length * 0.5, x + 30, 64 + side * length)
      ctx.stroke()
    }
  }
  ctx.strokeStyle = '#6b6a3a'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(0, 64)
  ctx.lineTo(500, 64)
  ctx.stroke()
  return finish(element, false)
}

/** Leafy mass for shrubs and street trees, as a soft alpha card. */
export function foliageTexture(seed: number, solid = false) {
  const { element, ctx } = canvas(256, 256)
  const random = createRandom(seed)
  if (solid) {
    ctx.fillStyle = '#3d5a2c'
    ctx.fillRect(0, 0, 256, 256)
  }
  for (let i = 0; i < (solid ? 2600 : 420); i++) {
    const a = random() * Math.PI * 2
    const r = solid ? random() * 400 : Math.sqrt(random()) * 110
    const x = solid ? random() * 256 : 128 + Math.cos(a) * r
    const y = solid ? random() * 256 : 128 + Math.sin(a) * r * 0.85
    ctx.fillStyle = `hsl(${88 + random() * 30} ${38 + random() * 18}% ${22 + random() * 22}%)`
    ctx.beginPath()
    ctx.ellipse(x, y, 6 + random() * 7, 3 + random() * 4, random() * Math.PI, 0, Math.PI * 2)
    ctx.fill()
  }
  return finish(element, solid)
}

/** A soft round shadow, for contact shadows under objects that don't need a real one. */
export function blobTexture() {
  const { element, ctx } = canvas(128, 128)
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(0,0,0,0.55)')
  g.addColorStop(0.5, 'rgba(0,0,0,0.2)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return finish(element, false, false)
}

/**
 * A shop seen through its glass at street level: warm light, a counter and shelves, soft
 * reflections of the street. Makes the ground floor feel occupied.
 */
export function shopfrontTexture() {
  const { element, ctx } = canvas(1024, 256)
  const back = ctx.createLinearGradient(0, 0, 0, 256)
  back.addColorStop(0, '#6f6257')
  back.addColorStop(0.55, '#a38a70')
  back.addColorStop(1, '#7a6a5a')
  ctx.fillStyle = back
  ctx.fillRect(0, 0, 1024, 256)
  const random = createRandom(55)
  // Ceiling lights pooling down.
  for (let x = 60; x < 1024; x += 140) {
    const g = ctx.createRadialGradient(x, 10, 0, x, 40, 120)
    g.addColorStop(0, 'rgba(255,230,190,0.9)')
    g.addColorStop(1, 'rgba(255,230,190,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 140, 0, 280, 200)
  }
  // Shelves and a counter, as soft silhouettes.
  for (let x = 20; x < 1024; x += 90 + random() * 60) {
    ctx.fillStyle = `rgba(70,55,45,${0.25 + random() * 0.2})`
    ctx.fillRect(x, 70 + random() * 30, 40 + random() * 40, 120)
  }
  ctx.fillStyle = 'rgba(240,232,220,0.55)'
  ctx.fillRect(0, 176, 1024, 14)
  // Street reflection across the glass.
  const sheen = ctx.createLinearGradient(0, 0, 1024, 256)
  sheen.addColorStop(0, 'rgba(255,255,255,0.18)')
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.02)')
  sheen.addColorStop(1, 'rgba(255,255,255,0.14)')
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, 1024, 256)
  return finish(element, false)
}
