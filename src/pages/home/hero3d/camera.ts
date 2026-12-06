import type { Plate } from './plates'

/**
 * Frames a photo plate in the hero, like a camera: the screen centred across and at `focus` down,
 * the photo covering the frame, then a slow push-in (zoom) and drift over the shot.
 *
 * Returns the CSS transform for the stage that holds the photo and the screen overlay, which uses
 * plate pixels as its coordinates and `transform-origin: 0 0`.
 */
export function frameTransform(
  plate: Plate,
  width: number,
  height: number,
  progress: number,
  /** Where the screen's centre sits, as a share of the frame height. */
  focus = 0.48,
) {
  const xs = plate.screen.map((p) => p[0])
  const ys = plate.screen.map((p) => p[1])
  const screenWidth = Math.max(...xs) - Math.min(...xs)
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2
  const maxZoom = Math.max(...plate.zoom)

  // Cover the frame, unless that would push the screen past the edges (tall phone frames).
  const cover = Math.max(width / plate.width, height / plate.height)
  const scale = Math.min(cover, (0.92 * width) / (screenWidth * maxZoom))

  const place = (size: number, plateSize: number, focus: number, at: number) => {
    const scaled = plateSize * scale
    if (scaled <= size) return (size - scaled) / 2
    return Math.min(0, Math.max(size - scaled, at - focus * scale))
  }
  const tx = place(width, plate.width, cx, width / 2)
  const ty = place(height, plate.height, cy, height * focus)

  const k = Math.min(1, Math.max(0, progress))
  const zoom = plate.zoom[0] + (plate.zoom[1] - plate.zoom[0]) * k
  const drift = plate.drift * k * scale
  // Zoom about the screen's centre, so the push-in stays on the billboard.
  const focusX = cx * scale + tx
  const focusY = cy * scale + ty
  const x = focusX * (1 - zoom) + tx * zoom + drift
  const y = focusY * (1 - zoom) + ty * zoom
  return {
    transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(scale * zoom).toFixed(5)})`,
    /** True when the photo doesn't fill the frame and the blurred backdrop shows. */
    letterboxed: plate.height * scale < height - 1 || plate.width * scale < width - 1,
  }
}
