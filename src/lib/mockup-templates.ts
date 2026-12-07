import lekki from '@/assets/hero/lagos-street-front.webp'
import ikeja from '@/assets/mockups/ikeja-morning.jpg'
import victoriaIsland from '@/assets/mockups/victoria-island-evening.jpg'
import type { LocationMockup, MockupPoint } from '@/types/domain'

function template(
  imageUrl: string,
  width: number,
  height: number,
  corners: [MockupPoint, MockupPoint, MockupPoint, MockupPoint],
  screenAspectRatio: number,
): LocationMockup {
  return {
    imageUrl,
    mediaKey: null,
    imageWidth: width,
    imageHeight: height,
    screenCorners: corners.map(([x, y]) => [
      x / width,
      y / height,
    ]) as LocationMockup['screenCorners'],
    screenAspectRatio,
    illustrative: true,
  }
}

/** Distinct illustrative placeholders. Admin uploads override these without resetting existing data. */
export const defaultMockups: Record<string, LocationMockup> = {
  loc_lekki: template(
    lekki,
    1536,
    864,
    [
      [482.5, 192.5],
      [1131, 194.5],
      [1131, 356],
      [482.5, 356],
    ],
    648 / 162,
  ),
  loc_ikeja: template(
    ikeja,
    1536,
    1024,
    [
      [329, 126],
      [1215, 126],
      [1215, 471],
      [329, 471],
    ],
    886 / 345,
  ),
  loc_vi: template(
    victoriaIsland,
    1536,
    1024,
    [
      [222, 183],
      [1309, 183],
      [1309, 476],
      [222, 476],
    ],
    1087 / 293,
  ),
}
export function defaultMockupFor(id?: string): LocationMockup {
  return defaultMockups[id ?? 'loc_lekki'] ?? defaultMockups.loc_lekki!
}

export function validMockupCorners(points: readonly MockupPoint[]): boolean {
  if (
    points.length !== 4 ||
    points.some((point) => point.some((value) => !Number.isFinite(value) || value < 0 || value > 1))
  )
    return false
  return points.every((a, index) => {
    const b = points[(index + 1) % 4]!
    const c = points[(index + 2) % 4]!
    return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > 0.00001
  })
}
