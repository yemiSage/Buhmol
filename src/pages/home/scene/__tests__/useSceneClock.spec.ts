import { describe, expect, it } from 'vitest'

import { lightAt } from '../useSceneClock'

describe('hero scene lighting', () => {
  it('is plain daylight at midday', () => {
    expect(lightAt(12)).toEqual({ night: 0, dusk: 0, lights: 0 })
  })

  it('peaks at dusk around half past six, with the lights coming on', () => {
    const dusk = lightAt(18.5)
    expect(dusk.dusk).toBe(1)
    expect(dusk.night).toBe(0)
    expect(dusk.lights).toBeGreaterThan(0)
  })

  it('is full night with every light on at midnight', () => {
    expect(lightAt(0)).toEqual({ night: 1, dusk: 0, lights: 1 })
  })

  it('never leaves the 0 to 1 range at any time of day', () => {
    for (let hour = 0; hour < 24; hour += 0.25) {
      for (const value of Object.values(lightAt(hour))) {
        expect(value).toBeGreaterThanOrEqual(0)
        expect(value).toBeLessThanOrEqual(1)
      }
    }
  })
})
