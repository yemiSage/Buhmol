/**
 * Content for the hero street scene. The scene is an illustration, so its colours are artwork
 * (ad creatives, cars, sky), not UI, and live here rather than in the design tokens.
 *
 * The advertisers are the fictional companies from the mock data. Their ads are made up.
 */

export type CreativeArt = 'bowl' | 'rings' | 'cap' | 'slots'

export interface Creative {
  id: string
  advertiser: string
  headline: string
  body: string
  cta: string
  art: CreativeArt
  colors: { bg: string; fg: string; accent: string; glow: string }
}

export const creatives = {
  kola: {
    id: 'kola',
    advertiser: 'Kola Foods',
    headline: 'Jollof night, sorted.',
    body: 'Hot plates delivered across Lekki.',
    cta: 'Order on the Kola app',
    art: 'bowl',
    colors: { bg: '#d9502a', fg: '#fff6ea', accent: '#ffc845', glow: '#ff7a45' },
  },
  lagoon: {
    id: 'lagoon',
    advertiser: 'Lagoon Fitness',
    headline: 'Your first week is on us.',
    body: 'New studio on Admiralty Way. Classes from 6am.',
    cta: 'Join at the front desk',
    art: 'rings',
    colors: { bg: '#0e5b60', fg: '#effffb', accent: '#7fe0c9', glow: '#3fc7b0' },
  },
  brightpath: {
    id: 'brightpath',
    advertiser: 'Brightpath Academy',
    headline: 'Admissions open for September.',
    body: 'Primary and secondary. Visit us any Saturday.',
    cta: 'Book a school tour',
    art: 'cap',
    colors: { bg: '#1f2a5c', fg: '#f4f2ff', accent: '#ffd166', glow: '#6f7fe0' },
  },
  house: {
    id: 'house',
    advertiser: 'Buhmol Media',
    headline: 'This slot could be yours.',
    body: '15 seconds, about 720 times a day.',
    cta: 'Book it on Buhmol',
    art: 'slots',
    colors: { bg: '#f5f3ec', fg: '#1e1f21', accent: '#3d6b4f', glow: '#f3e7c4' },
  },
} as const satisfies Record<string, Creative>

/**
 * One 2-minute loop: 8 slots of 15 seconds (PRD 4.2). Each advertiser here booked a Quarter
 * package (2 slots), so each appears twice per loop.
 */
export const loop: Creative[] = [
  creatives.kola,
  creatives.lagoon,
  creatives.brightpath,
  creatives.house,
  creatives.kola,
  creatives.lagoon,
  creatives.brightpath,
  creatives.house,
]
export const SLOTS_PER_ADVERTISER = 2

/** Time-lapse speed: one scene hour lasts 2 real seconds, one 15-second slot lasts 3. */
export const MS_PER_SCENE_HOUR = 2000
export const MS_PER_SLOT = 3000
/** The loop repeats 30 times an hour (3,600s / 120s). */
export const LOOPS_PER_HOUR = 30

// ------------------------------------------------------------------------------------ Street

/** Stage coordinates: the scene is drawn on a 1200 × 560 canvas. */
export const STAGE = { width: 1200, height: 560 }

export type VehicleKind = 'danfo' | 'sedan' | 'suv' | 'keke' | 'okada' | 'bus'

export interface Vehicle {
  kind: VehicleKind
  color: string
  /** Near lane drives left to right, far lane right to left. */
  lane: 'near' | 'far'
  /** Seconds into the lane's cycle, so vehicles start spread out. */
  offset: number
}

export const vehicleSize: Record<VehicleKind, { width: number; height: number }> = {
  danfo: { width: 130, height: 56 },
  sedan: { width: 100, height: 40 },
  suv: { width: 104, height: 46 },
  keke: { width: 60, height: 52 },
  okada: { width: 52, height: 50 },
  bus: { width: 230, height: 64 },
}

/** Seconds a vehicle takes to cross the stage. Farther traffic looks slower. */
export const LANE_SECONDS = { near: 7, far: 9.5 }

export const vehicles: Vehicle[] = [
  { kind: 'danfo', color: '#f2c230', lane: 'near', offset: 0 },
  { kind: 'sedan', color: '#e8e4da', lane: 'near', offset: 1.3 },
  { kind: 'okada', color: '#b8483a', lane: 'near', offset: 2.4 },
  { kind: 'suv', color: '#3b4a5a', lane: 'near', offset: 3.5 },
  { kind: 'keke', color: '#f2c230', lane: 'near', offset: 4.7 },
  { kind: 'sedan', color: '#b8483a', lane: 'near', offset: 5.8 },
  { kind: 'bus', color: '#2b5c9e', lane: 'far', offset: 0 },
  { kind: 'sedan', color: '#5c6670', lane: 'far', offset: 2.6 },
  { kind: 'danfo', color: '#f2c230', lane: 'far', offset: 4.4 },
  { kind: 'keke', color: '#2e7d4f', lane: 'far', offset: 6.3 },
  { kind: 'suv', color: '#e8e4da', lane: 'far', offset: 7.8 },
]

export type PersonKind = 'walker' | 'dress' | 'gele' | 'hawker' | 'backpack'

export interface Person {
  kind: PersonKind
  skin: string
  top: string
  bottom: string
  direction: 'right' | 'left'
  seconds: number
  offset: number
  /** 0.9 to 1.1: people vary in height. */
  scale: number
}

export const people: Person[] = [
  {
    kind: 'walker',
    skin: '#5a3a29',
    top: '#3d6b4f',
    bottom: '#2b2e33',
    direction: 'right',
    seconds: 6.5,
    offset: 0,
    scale: 1,
  },
  {
    kind: 'gele',
    skin: '#7a4e33',
    top: '#c2553a',
    bottom: '#c2553a',
    direction: 'left',
    seconds: 8,
    offset: 1.5,
    scale: 0.96,
  },
  {
    kind: 'backpack',
    skin: '#3e2a1f',
    top: '#e8e4da',
    bottom: '#40506a',
    direction: 'right',
    seconds: 5.5,
    offset: 2.8,
    scale: 1.04,
  },
  {
    kind: 'hawker',
    skin: '#5a3a29',
    top: '#e0a43a',
    bottom: '#5b4636',
    direction: 'left',
    seconds: 9,
    offset: 4.2,
    scale: 0.98,
  },
  {
    kind: 'dress',
    skin: '#7a4e33',
    top: '#6f5ba7',
    bottom: '#6f5ba7',
    direction: 'right',
    seconds: 7.5,
    offset: 5.5,
    scale: 0.94,
  },
  {
    kind: 'walker',
    skin: '#3e2a1f',
    top: '#2f5d8a',
    bottom: '#d9d2c3',
    direction: 'left',
    seconds: 6,
    offset: 3.4,
    scale: 1.06,
  },
]

/** Buildings on the skyline: [x, width, height], standing on the far pavement. */
export const farBuildings: [number, number, number][] = [
  [20, 60, 120],
  [85, 40, 170],
  [130, 70, 95],
  [205, 45, 210],
  [255, 80, 140],
  [345, 50, 180],
  [400, 65, 120],
  [470, 40, 230],
  [515, 90, 150],
  [610, 55, 200],
  [670, 70, 130],
  [745, 45, 250],
  [795, 85, 160],
  [885, 50, 190],
  [940, 75, 125],
  [1020, 40, 215],
  [1065, 70, 150],
  [1140, 60, 185],
]
export const nearBuildings: [number, number, number][] = [
  [-10, 100, 150],
  [95, 55, 205],
  [150, 95, 110],
  [955, 70, 170],
  [1030, 110, 120],
  [1145, 70, 215],
]
export const HORIZON_Y = 338
