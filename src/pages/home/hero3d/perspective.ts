import type { Point } from './plates'

/**
 * Projective maps for placing a flat element onto a photographed surface.
 *
 * `quadTransform(w, h, corners)` returns a CSS `matrix3d()` that maps a w × h box (with
 * `transform-origin: 0 0`) onto four corners: top left, top right, bottom right, bottom left.
 */

/** Solves A x = b for an 8 × 8 system by Gaussian elimination with partial pivoting. */
function solve(a: number[][], b: number[]): number[] {
  const n = b.length
  const m = a.map((row, i) => [...row, b[i]!])
  for (let col = 0; col < n; col++) {
    let pivot = col
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(m[r]![col]!) > Math.abs(m[pivot]![col]!)) pivot = r
    }
    ;[m[col], m[pivot]] = [m[pivot]!, m[col]!]
    const p = m[col]![col]!
    for (let c = col; c <= n; c++) m[col]![c]! /= p
    for (let r = 0; r < n; r++) {
      if (r === col) continue
      const f = m[r]![col]!
      for (let c = col; c <= n; c++) m[r]![c]! -= f * m[col]![c]!
    }
  }
  return m.map((row) => row[n]!)
}

/** The 3 × 3 homography (row-major, h33 = 1) taking `from` points to `to` points. */
export function homography(from: Point[], to: Point[]): number[] {
  const a: number[][] = []
  const b: number[] = []
  for (let i = 0; i < 4; i++) {
    const [x, y] = from[i]!
    const [u, v] = to[i]!
    a.push([x, y, 1, 0, 0, 0, -u * x, -u * y])
    b.push(u)
    a.push([0, 0, 0, x, y, 1, -v * x, -v * y])
    b.push(v)
  }
  return [...solve(a, b), 1]
}

/** Applies a homography to a point. */
export function project(h: number[], [x, y]: Point): Point {
  const w = h[6]! * x + h[7]! * y + h[8]!
  return [(h[0]! * x + h[1]! * y + h[2]!) / w, (h[3]! * x + h[4]! * y + h[5]!) / w]
}

export function quadTransform(width: number, height: number, corners: Point[]): string {
  const h = homography(
    [
      [0, 0],
      [width, 0],
      [width, height],
      [0, height],
    ],
    corners,
  )
  // CSS matrix3d is column-major 4 × 4. The homography fills x, y and w; z passes through.
  const m = [h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, h[8]]
  return `matrix3d(${m.map((n) => Number(n!.toFixed(10))).join(',')})`
}
