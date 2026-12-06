import {
  BackSide,
  BoxGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshDepthMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RGBADepthPacking,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type Texture,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

import {
  asphaltTexture,
  blobTexture,
  createRandom,
  curtainWallTexture,
  foliageTexture,
  frondTexture,
  pavingTexture,
  shopfrontTexture,
  plasterTexture,
  trunkTexture,
  windowTexture,
} from './textures'

/**
 * A Lagos street at golden hour, built from boxes, tubes and alpha cards. The billboard's LED
 * face sits on the host building's facade at z = 0, 12.6 m × 4.2 m (3 : 1), centred on x = 0.
 *
 * Units are metres. +x is right, +y is up, +z points from the facade towards the camera.
 */

export const SCREEN = { width: 12.6, height: 4.2, centerY: 4.55, z: 0.42 } as const

export const SUN_DIRECTION = new Vector3(-0.62, 0.48, 0.62).normalize()

interface Built {
  textures: Texture[]
}

function box(
  w: number,
  h: number,
  d: number,
  material: MeshStandardMaterial | MeshBasicMaterial,
  x: number,
  y: number,
  z: number,
  shadows = true,
) {
  const mesh = new Mesh(new BoxGeometry(w, h, d), material)
  mesh.position.set(x, y, z)
  mesh.castShadow = shadows
  mesh.receiveShadow = shadows
  return mesh
}

/** Plaster on the sides and back, a window grid on the front. UVs repeat once per bay. */
function building(options: {
  x: number
  z: number
  w: number
  h: number
  d: number
  front: Texture
  side: Texture
  bayW: number
  bayH: number
  tint?: string
}) {
  const { x, z, w, h, d } = options
  const front = options.front.clone()
  front.needsUpdate = true
  front.repeat.set(w / options.bayW, h / options.bayH)
  const side = options.side.clone()
  side.needsUpdate = true
  side.repeat.set(d / 6, h / 6)
  const sideMaterial = new MeshStandardMaterial({
    map: side,
    roughness: 0.9,
    color: options.tint ?? '#ffffff',
  })
  const frontMaterial = new MeshStandardMaterial({ map: front, roughness: 0.55, metalness: 0.05 })
  const mesh = new Mesh(new BoxGeometry(w, h, d), [
    sideMaterial,
    sideMaterial,
    sideMaterial,
    sideMaterial,
    frontMaterial,
    sideMaterial,
  ])
  mesh.position.set(x, h / 2, z - d / 2)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return { mesh, textures: [front, side] }
}

function skyDome() {
  const material = new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      zenith: { value: new Color('#8fb7dc') },
      horizon: { value: new Color('#f7dcc0') },
      glow: { value: new Color('#fff1d6') },
      sun: { value: SUN_DIRECTION.clone() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 zenith; uniform vec3 horizon; uniform vec3 glow; uniform vec3 sun;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, 0.0, 1.0);
        vec3 col = mix(horizon, zenith, pow(h, 0.55));
        float s = max(dot(normalize(vDir), sun), 0.0);
        col += glow * (pow(s, 6.0) * 0.35 + pow(s, 64.0) * 0.6);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
  return new Mesh(new SphereGeometry(400, 32, 16), material)
}

/** A curved palm with tapering trunk and drooping fronds. Fronds cast leaf-shaped shadows. */
function palm(
  x: number,
  z: number,
  height: number,
  lean: Vector3,
  seed: number,
  frond: MeshStandardMaterial,
  frondDepth: MeshDepthMaterial,
  trunk: MeshStandardMaterial,
) {
  const group = new Group()
  const random = createRandom(seed)
  const top = new Vector3(lean.x, height, lean.z)
  const curve = new CatmullRomCurve3([
    new Vector3(0, 0, 0),
    new Vector3(lean.x * 0.15, height * 0.35, lean.z * 0.15),
    new Vector3(lean.x * 0.55, height * 0.72, lean.z * 0.55),
    top,
  ])
  const geometry = new TubeGeometry(curve, 40, 0.24, 12, false)
  // Taper: pull each ring towards the curve as it rises.
  const position = geometry.attributes.position!
  const uv = geometry.attributes.uv!
  const point = new Vector3()
  const vertex = new Vector3()
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i)
    curve.getPointAt(u, point)
    vertex
      .fromBufferAttribute(position, i)
      .sub(point)
      .multiplyScalar(1.15 - u * 0.55)
      .add(point)
    position.setXYZ(i, vertex.x, vertex.y, vertex.z)
  }
  geometry.computeVertexNormals()
  const trunkMesh = new Mesh(geometry, trunk)
  trunkMesh.castShadow = true
  trunkMesh.receiveShadow = true
  group.add(trunkMesh)

  const count = 13
  for (let i = 0; i < count; i++) {
    const length = 3.4 + random() * 1.2
    const g = new PlaneGeometry(length, 1.15, 14, 2)
    g.translate(length / 2, 0, 0)
    const p = g.attributes.position!
    const droop = 0.1 + random() * 0.09
    for (let v = 0; v < p.count; v++) {
      const px = p.getX(v)
      const py = p.getY(v)
      // Arch up then droop, and fold the leaflets into a shallow V.
      p.setY(v, Math.abs(py) * 0.35 + px * 0.55 - droop * px * px)
      p.setZ(v, py)
    }
    g.computeVertexNormals()
    const leaf = new Mesh(g, frond)
    leaf.customDepthMaterial = frondDepth
    leaf.castShadow = true
    leaf.receiveShadow = true
    leaf.position.copy(top)
    leaf.rotation.y = (i / count) * Math.PI * 2 + random() * 0.3
    leaf.rotation.z = -0.15 + random() * 0.35
    group.add(leaf)
  }
  const crown = new Mesh(new SphereGeometry(0.34, 16, 12), trunk)
  crown.position.copy(top)
  crown.castShadow = true
  group.add(crown)

  group.position.set(x, 0, z)
  return group
}

export function buildCity(scene: Scene, screenTexture: Texture): Built {
  const textures: Texture[] = []
  const keep = <T extends Texture>(t: T) => (textures.push(t), t)

  scene.add(skyDome())

  // ------------------------------------------------------------ ground
  const paving = keep(pavingTexture())
  paving.repeat.set(16, 12)
  const ground = new Mesh(
    new PlaneGeometry(120, 90),
    new MeshStandardMaterial({ map: paving, roughness: 0.82 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.set(0, 0, 0)
  ground.receiveShadow = true
  scene.add(ground)

  const asphalt = keep(asphaltTexture())
  asphalt.repeat.set(40, 3)
  const road = new Mesh(
    new PlaneGeometry(160, 9),
    new MeshStandardMaterial({ map: asphalt, roughness: 0.95 }),
  )
  road.rotation.x = -Math.PI / 2
  road.position.set(0, 0.01, 24)
  road.receiveShadow = true
  scene.add(road)
  const curb = new MeshStandardMaterial({ color: '#cfc5b6', roughness: 0.8 })
  scene.add(box(160, 0.16, 0.35, curb, 0, 0.08, 19.4))

  // ------------------------------------------------------------ host building
  const plaster = keep(plasterTexture('#ece6dc', 3))
  const warmPlaster = keep(plasterTexture('#dcc6ad', 7))
  const greyPlaster = keep(plasterTexture('#cfcac2', 9))

  const host = building({
    x: 0,
    z: 0,
    w: 17,
    h: 8.4,
    d: 16,
    front: plaster,
    side: plaster,
    bayW: 6,
    bayH: 6,
  })
  textures.push(...host.textures)
  scene.add(host.mesh)

  // Floor slabs as thin ledges catch light and add depth.
  const ledge = new MeshStandardMaterial({ color: '#f1e9dc', roughness: 0.7 })
  for (const y of [7.3]) scene.add(box(17.4, 0.22, 0.5, ledge, 0, y, 0.2))
  scene.add(box(17.6, 0.5, 0.9, ledge, 0, 8.4, 0.1))

  // Storefront at street level: a lit shop behind glass, slim mullions and a canopy.
  const shop = keep(shopfrontTexture())
  const glass = new MeshStandardMaterial({
    map: shop,
    emissiveMap: shop,
    emissive: new Color('#7a6650'),
    roughness: 0.08,
    metalness: 0.1,
  })
  scene.add(box(16, 2.05, 0.1, glass, 0, 1.02, 0.06, false))
  const mullion = new MeshStandardMaterial({ color: '#c9c4bb', roughness: 0.4, metalness: 0.6 })
  for (let x = -8; x <= 8; x += 2) scene.add(box(0.07, 2.05, 0.12, mullion, x, 1.02, 0.1))
  scene.add(box(17, 0.14, 1.1, ledge, 0, 2.12, 0.55))

  // ------------------------------------------------------------ the billboard
  const steel = new MeshStandardMaterial({ color: '#1d1d1f', roughness: 0.35, metalness: 0.7 })
  const frame = new Mesh(
    new RoundedBoxGeometry(SCREEN.width + 0.36, SCREEN.height + 0.36, 0.36, 3, 0.06),
    steel,
  )
  frame.position.set(0, SCREEN.centerY, 0.22)
  frame.castShadow = true
  frame.receiveShadow = true
  scene.add(frame)
  // Brackets tying the cabinet back to the wall.
  for (const x of [-4.5, 4.5]) {
    scene.add(box(0.22, 0.4, 0.5, steel, x, SCREEN.centerY + SCREEN.height / 2 + 0.25, 0.2))
    scene.add(box(0.22, 0.4, 0.5, steel, x, SCREEN.centerY - SCREEN.height / 2 - 0.25, 0.2))
  }
  const face = new Mesh(
    new PlaneGeometry(SCREEN.width, SCREEN.height),
    new MeshBasicMaterial({
      map: screenTexture,
      toneMapped: false,
      color: new Color(1, 1, 1),
    }),
  )
  face.position.set(0, SCREEN.centerY, SCREEN.z)
  scene.add(face)

  // ------------------------------------------------------------ neighbours
  const coolWindows = keep(
    windowTexture({
      frame: '#d9d6d0',
      wall: '#c8c3bb',
      glassTop: '#b5c8d6',
      glassBottom: '#41566a',
      cols: 3,
      rows: 3,
      seed: 8,
      inset: 10,
    }),
  )
  const left = building({
    x: -18.5,
    z: -4,
    w: 14,
    h: 27,
    d: 14,
    front: coolWindows,
    side: greyPlaster,
    bayW: 3.4,
    bayH: 3.4,
  })
  textures.push(...left.textures)
  scene.add(left.mesh)

  const warmWindows = keep(
    windowTexture({
      frame: '#5b4636',
      wall: '#d8b796',
      glassTop: '#a9b9c2',
      glassBottom: '#4d5a63',
      cols: 3,
      rows: 2,
      seed: 13,
    }),
  )
  const right = building({
    x: 17.5,
    z: 2.2,
    w: 15,
    h: 13.5,
    d: 14,
    front: warmWindows,
    side: warmPlaster,
    bayW: 4.5,
    bayH: 3,
  })
  textures.push(...right.textures)
  scene.add(right.mesh)

  // The host's tower, set back behind the podium the screen sits on.
  const towerGlass = keep(curtainWallTexture(4, ['#bcd0e0', '#7f95a8']))
  const tower = building({
    x: 0.5,
    z: -9,
    w: 14,
    h: 15,
    d: 12,
    front: towerGlass,
    side: greyPlaster,
    bayW: 7,
    bayH: 14,
  })
  textures.push(...tower.textures)
  scene.add(tower.mesh)

  // Distant towers fade into the haze.
  const towerTextures = [
    keep(curtainWallTexture(1, ['#a8bdd0', '#5d7184'])),
    keep(curtainWallTexture(2, ['#c9c6c0', '#7c7a76'])),
    keep(curtainWallTexture(3, ['#b2c6c9', '#5b6f73'])),
  ]
  const random = createRandom(77)
  const towers: [number, number, number, number][] = [
    [-34, -38, 12, 58],
    [-18, -52, 14, 82],
    [2, -60, 16, 66],
    [22, -46, 12, 74],
    [38, -36, 14, 50],
    [-46, -28, 12, 36],
    [12, -30, 10, 34],
  ]
  for (const [x, z, w, h] of towers) {
    const map = towerTextures[Math.floor(random() * towerTextures.length)]!.clone()
    map.needsUpdate = true
    map.repeat.set(w / 8, h / 16)
    textures.push(map)
    const material = new MeshStandardMaterial({ map, roughness: 0.25, metalness: 0.35 })
    const tower = new Mesh(new BoxGeometry(w, h, w), material)
    tower.position.set(x, h / 2, z)
    scene.add(tower)
  }

  // ------------------------------------------------------------ street furniture and plants
  const frondMap = keep(frondTexture())
  const frond = new MeshStandardMaterial({
    map: frondMap,
    alphaTest: 0.45,
    side: DoubleSide,
    roughness: 0.75,
  })
  const frondDepth = new MeshDepthMaterial({
    depthPacking: RGBADepthPacking,
    map: frondMap,
    alphaTest: 0.45,
  })
  const trunkMap = keep(trunkTexture())
  trunkMap.repeat.set(1, 6)
  const trunk = new MeshStandardMaterial({ map: trunkMap, roughness: 0.9 })

  scene.add(palm(-9.4, 4.2, 9.6, new Vector3(-0.6, 0, 0.5), 1, frond, frondDepth, trunk))
  scene.add(palm(9.2, 6.4, 8.4, new Vector3(0.8, 0, 0.3), 2, frond, frondDepth, trunk))
  scene.add(palm(-15.5, 7.5, 10.8, new Vector3(0.4, 0, 0.2), 3, frond, frondDepth, trunk))
  scene.add(palm(14.5, 12.5, 9.5, new Vector3(-0.5, 0, 0.6), 4, frond, frondDepth, trunk))

  const concrete = new MeshStandardMaterial({ color: '#d8d0c4', roughness: 0.85 })
  const hedgeMap = keep(foliageTexture(9, true))
  hedgeMap.repeat.set(3, 1)
  const hedgeMaterial = new MeshStandardMaterial({
    map: hedgeMap,
    color: '#d3dcc0',
    roughness: 0.95,
  })
  const soil = new MeshStandardMaterial({ color: '#4a3b2c', roughness: 1 })

  // Planters along the plaza.
  const planters: [number, number, number][] = [
    [-5.6, 9.5, 3.2],
    [5.8, 10.5, 3.2],
    [-12, 11, 2.6],
  ]
  planters.forEach(([x, z, w], i) => {
    const planter = new Mesh(new RoundedBoxGeometry(w, 0.7, 1.2, 2, 0.08), concrete)
    planter.position.set(x, 0.35, z)
    planter.castShadow = true
    planter.receiveShadow = true
    scene.add(planter)
    scene.add(box(w - 0.2, 0.05, 1, soil, x, 0.68, z, false))
    // Clipped hedge, like a landscaped plaza.
    const hedge = new Mesh(new RoundedBoxGeometry(w - 0.25, 0.75, 0.95, 4, 0.3), hedgeMaterial)
    hedge.position.set(x, 1.02, z)
    hedge.castShadow = true
    hedge.receiveShadow = true
    scene.add(hedge)
    void i
  })

  // Benches: concrete plinths with a timber seat.
  const timber = new MeshStandardMaterial({ color: '#a26b3f', roughness: 0.6 })
  for (const [x, z] of [
    [-1.6, 8.4],
    [2.4, 8.4],
  ] as const) {
    scene.add(box(0.4, 0.42, 0.55, concrete, x - 0.9, 0.21, z))
    scene.add(box(0.4, 0.42, 0.55, concrete, x + 0.9, 0.21, z))
    const seat = new Mesh(new RoundedBoxGeometry(2.4, 0.09, 0.6, 2, 0.03), timber)
    seat.position.set(x, 0.47, z)
    seat.castShadow = true
    seat.receiveShadow = true
    scene.add(seat)
  }

  // Bollards in front of the storefront.
  const bollard = new MeshStandardMaterial({ color: '#b9b4ac', roughness: 0.3, metalness: 0.8 })
  for (let x = -7; x <= 7; x += 2) {
    const b = new Mesh(new CylinderGeometry(0.11, 0.13, 0.9, 16), bollard)
    b.position.set(x, 0.45, 3.4)
    b.castShadow = true
    scene.add(b)
  }

  // Street lamps: slim poles with a long arm.
  const pole = new MeshStandardMaterial({ color: '#3a3936', roughness: 0.45, metalness: 0.6 })
  for (const [x, z, dir] of [
    [-6.8, 13.5, 1],
    [7.2, 15.5, -1],
  ] as const) {
    const p = new Mesh(new CylinderGeometry(0.07, 0.1, 7, 12), pole)
    p.position.set(x, 3.5, z)
    p.castShadow = true
    scene.add(p)
    const arm = box(1.6, 0.08, 0.08, pole, x + dir * 0.78, 6.95, z)
    scene.add(arm)
    scene.add(box(0.7, 0.12, 0.28, pole, x + dir * 1.5, 6.88, z))
  }

  // Soft contact shadows under things that sit on the ground.
  const blob = keep(blobTexture())
  const blobMaterial = new MeshBasicMaterial({
    map: blob,
    transparent: true,
    depthWrite: false,
    opacity: 0.5,
  })
  for (const [x, z, w, d] of [
    [-5.6, 9.5, 4, 2],
    [5.8, 10.5, 4, 2],
    [-12, 11, 3.4, 2],
  ] as const) {
    const shadow = new Mesh(new PlaneGeometry(w, d), blobMaterial)
    shadow.rotation.x = -Math.PI / 2
    shadow.position.set(x, 0.02, z)
    scene.add(shadow)
  }

  return { textures }
}
