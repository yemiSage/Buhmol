import angle from '@/assets/hero/lagos-street-angle.webp'
import front from '@/assets/hero/lagos-street-front.webp'

/**
 * The photographs the hero film is shot on: one plate per camera angle. Each lists where the
 * billboard's screen sits in the photo (its four corners, in image pixels), so the live Buhmol page
 * can be mapped onto it in perspective.
 *
 * To use real photos of Buhmol's screens: add the image, measure the four inner corners of the
 * screen (top left, top right, bottom right, bottom left) and replace a plate below. `aspect` is
 * the screen's real width ÷ height, so the page isn't stretched.
 *
 * Current plates: generated photographs of a Lagos street (placeholders until Buhmol shoots its
 * own locations).
 */

export type Point = [number, number]

export interface Plate {
  src: string
  width: number
  height: number
  /** Screen corners in image pixels: top left, top right, bottom right, bottom left. */
  screen: [Point, Point, Point, Point]
  aspect: number
  /** Camera move over the shot: zoom from and to (1 = framed), and a sideways drift in px. */
  zoom: [number, number]
  drift: number
  /** Seconds on screen before the cut. */
  duration: number
}

export const PLATES: Plate[] = [
  {
    src: front,
    width: 1536,
    height: 864,
    screen: [
      [482.5, 192.5],
      [1131, 194.5],
      [1131, 356],
      [482.5, 356],
    ],
    aspect: 648 / 162,
    zoom: [1.22, 1.34],
    drift: -30,
    duration: 6.5,
  },
  {
    src: angle,
    width: 1536,
    height: 864,
    screen: [
      [579, 87],
      [1304.5, 318.5],
      [1304.5, 472],
      [577, 347],
    ],
    aspect: 3.4,
    zoom: [1.1, 1.22],
    drift: 24,
    duration: 6.5,
  },
]
