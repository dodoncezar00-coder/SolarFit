import { describe, expect, it } from 'vitest'
import { bestLayout, COLS, dailyEnergy, inShadow, isBlocked, LEVELS, panelLight, score, sunPosition } from './shadows'

describe('sun position', () => {
  it('is due south at solar noon, highest in June', () => {
    const june = sunPosition(23.4, 12)
    const dec = sunPosition(-23.4, 12)
    expect(june.azimuth).toBeCloseTo(180, 5)
    expect(june.elevation).toBeCloseTo(90 - 47 + 23.4, 5)
    expect(dec.elevation).toBeCloseTo(90 - 47 - 23.4, 5)
  })

  it('rises in the east and sets in the west', () => {
    expect(sunPosition(0, 8).azimuth).toBeLessThan(180)
    expect(sunPosition(0, 16).azimuth).toBeGreaterThan(180)
    expect(sunPosition(0, 6).elevation).toBeCloseTo(0, 0)
  })
})

describe('shadows', () => {
  const pole = { kind: 'chimney' as const, x: 5, y: 2, w: 1, d: 1, h: 2 }

  it('a box shades the point straight north of it at noon, within its shadow length', () => {
    const { elevation, azimuth } = sunPosition(0, 12) // 43° high
    const reach = 2 / Math.tan((elevation * Math.PI) / 180) // ≈ 2.1
    expect(inShadow(5, 2 - 0.5 - reach + 0.2, pole, elevation, azimuth)).toBe(true)
    expect(inShadow(5, 2 - 0.5 - reach - 0.3, pole, elevation, azimuth)).toBe(false)
    expect(inShadow(5, 3.5, pole, elevation, azimuth)).toBe(false) // south of the box: sunny
  })

  it('panels get no light at night and most light near noon', () => {
    expect(panelLight(-5, 180)).toBe(0)
    const noon = sunPosition(0, 12)
    const morning = sunPosition(0, 8)
    expect(panelLight(noon.elevation, noon.azimuth)).toBeGreaterThan(panelLight(morning.elevation, morning.azimuth))
  })
})

describe('levels', () => {
  it('chimney cells cannot hold panels', () => {
    expect(isBlocked(LEVELS[0], 1 * COLS + 6)).toBe(true)
    expect(isBlocked(LEVELS[0], 0)).toBe(false)
  })

  it('the chimney shades the tile north of it much longer in December than in June', () => {
    const north = 0 * COLS + 6
    const june = dailyEnergy(LEVELS[0])
    const dec = dailyEnergy(LEVELS[1])
    expect(dec[north] / Math.max(...dec)).toBeLessThan(0.2)
    expect(june[north] / Math.max(...june)).toBeGreaterThan(0.4)
  })

  it('every level has both sunny and badly shaded free tiles', () => {
    for (const level of LEVELS) {
      const e = dailyEnergy(level)
      const free = e.filter((_, c) => !isBlocked(level, c))
      expect(Math.min(...free) / Math.max(...free)).toBeLessThan(0.7)
    }
  })

  it('the best layout scores 100 % and never uses blocked cells', () => {
    for (const level of LEVELS) {
      const best = bestLayout(level)
      expect(best).toHaveLength(level.panels)
      expect(best.some((c) => isBlocked(level, c))).toBe(false)
      expect(score(level, best)).toBeCloseTo(1, 10)
    }
  })

  it('a layout in the shade scores less than the best', () => {
    const level = LEVELS[1]
    const e = dailyEnergy(level)
    const worst = e
      .map((v, i) => [v, i] as const)
      .filter(([, i]) => !isBlocked(level, i))
      .sort((a, b) => a[0] - b[0])
      .slice(0, level.panels)
      .map(([, i]) => i)
    expect(score(level, worst)).toBeLessThan(0.9)
  })
})
