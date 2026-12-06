import { describe, expect, it } from 'vitest'

import { homography, project, quadTransform } from '../perspective'
import type { Point } from '../plates'

const box: Point[] = [
  [0, 0],
  [800, 0],
  [800, 200],
  [0, 200],
]
const quad: Point[] = [
  [579, 87],
  [1304, 318],
  [1304, 472],
  [577, 347],
]

describe('perspective', () => {
  it('maps every corner of the box onto the screen corners', () => {
    const h = homography(box, quad)
    box.forEach((corner, i) => {
      const [x, y] = project(h, corner)
      expect(x).toBeCloseTo(quad[i]![0], 6)
      expect(y).toBeCloseTo(quad[i]![1], 6)
    })
  })

  it('is a plain scale and move for an upright rectangle', () => {
    const css = quadTransform(800, 200, [
      [100, 50],
      [500, 50],
      [500, 150],
      [100, 150],
    ])
    expect(css).toBe('matrix3d(0.5,0,0,0,0,0.5,0,0,0,0,1,0,100,50,0,1)')
  })
})
