// Unit tests on made-up data only (no benchmark scenario is used here, as the pre-registration requires).
import { describe, expect, it } from 'vitest'
import { capexLei, defaultEcon, npv, paybackYears, yearlySavings } from './economics.ts'
import { makeLoad, shapeAt } from './load.ts'
import { hourlyOptimiser, monthlyBalance, ruleOfThumb, valueOf } from './methods.ts'
import { monthlyTotals, simulate } from './simulate.ts'
import { nearestPlace, PLACES } from './locations.ts'
import { ORIENTATION } from './orientation.ts'

const START = Date.UTC(2015, 0, 1)
const DAY = 24

/** A made-up sunny day: 1 kWp gives 800 W at local noon, 0 at night. */
function fakeSun(days: number): Uint16Array {
  const out = new Uint16Array(days * DAY)
  for (let i = 0; i < out.length; i++) {
    const localHour = (i + 2) % 24
    out[i] = localHour >= 7 && localHour <= 17 ? Math.round(800 * Math.sin((Math.PI * (localHour - 6)) / 12)) : 0
  }
  return out
}

describe('simulate', () => {
  it('conserves energy without a battery: pv = self + export, load = self + import', () => {
    const pv = fakeSun(30)
    const load = new Float64Array(pv.length).fill(0.4)
    const f = simulate(pv, load, 3)
    expect(f.self + f.export).toBeCloseTo(f.pv, 6)
    expect(f.self + f.import).toBeCloseTo(f.load, 6)
  })

  it('a battery moves daytime surplus into the night, losing about 10 %', () => {
    const pv = fakeSun(30)
    const load = new Float64Array(pv.length).fill(0.4)
    const without = simulate(pv, load, 5)
    const withBattery = simulate(pv, load, 5, 10)
    expect(withBattery.self).toBeGreaterThan(without.self)
    expect(withBattery.export).toBeLessThan(without.export)
    const shifted = withBattery.self - without.self
    const lostExport = without.export - withBattery.export
    expect(shifted / lostExport).toBeGreaterThan(0.85)
    expect(shifted / lostExport).toBeLessThanOrEqual(0.9 + 1e-9)
  })

  it('zero panels means everything is imported', () => {
    const pv = fakeSun(10)
    const load = new Float64Array(pv.length).fill(1)
    const f = simulate(pv, load, 0)
    expect(f.self).toBe(0)
    expect(f.import).toBeCloseTo(8766, 6)
  })

  it('monthly totals add up to the series total', () => {
    const series = new Float64Array(24 * 365).fill(1)
    const m = monthlyTotals(series, START)
    expect(m.reduce((a, b) => a + b, 0)).toBe(24 * 365)
    expect(m[1]).toBe(24 * 28)
  })
})

describe('load', () => {
  it('is scaled to the requested yearly use', () => {
    const hours = 24 * 365 * 2
    const load = makeLoad('family', 3000, START, hours, 7)
    const total = load.reduce((a, b) => a + b, 0)
    expect((total * 8766) / hours).toBeCloseTo(3000, 6)
  })

  it('is reproducible for a seed and different for another seed', () => {
    const a = makeLoad('homeDay', 2000, START, 500, 1)
    const b = makeLoad('homeDay', 2000, START, 500, 1)
    const c = makeLoad('homeDay', 2000, START, 500, 2)
    expect(Array.from(a)).toEqual(Array.from(b))
    expect(Array.from(a)).not.toEqual(Array.from(c))
  })

  it('electric-heavy homes use more on July afternoons than in April', () => {
    expect(shapeAt('electric', 15, 6, 3)).toBeGreaterThan(shapeAt('electric', 15, 3, 3) + 1)
    expect(shapeAt('family', 15, 6, 3)).toBeLessThan(shapeAt('family', 19, 6, 3))
  })
})

describe('economics', () => {
  it('prices a 5 kWp system like the installer list (3,900 € + 500 €)', () => {
    expect(capexLei(5, 0)).toBeCloseTo((780 * 5 + 500) * 19.8, 6)
    expect(capexLei(0, 0)).toBe(0)
  })

  it('NPV rises with savings and is zero for no system', () => {
    expect(npv(0, 0, 1000)).toBe(0)
    expect(npv(5, 0, 20000)).toBeGreaterThan(npv(5, 0, 10000))
  })

  it('a kWh used at home is worth more than one exported', () => {
    const e = defaultEcon()
    expect(yearlySavings(1, 0, e.tariff.premier)).toBeGreaterThan(yearlySavings(0, 1, e.tariff.premier))
  })

  it('payback is between 0 and the lifetime, or null when it never pays', () => {
    const p = paybackYears(5, 0, 25000)
    expect(p).not.toBeNull()
    expect(p!).toBeGreaterThan(0)
    expect(p!).toBeLessThan(20)
    expect(paybackYears(5, 0, 100)).toBeNull()
  })
})

describe('methods', () => {
  const pv = fakeSun(365)
  const load = makeLoad('family', 3600, START, pv.length, 3)
  const input = { pv, load, startUtcMs: START, tariff: 4.58 }

  it('rule of thumb covers the yearly use at 1,200 kWh per kWp', () => {
    expect(ruleOfThumb(input)).toEqual({ kwp: 3, batteryKwh: 0 })
  })

  it('the hourly optimiser is never worse than the other methods on its own data', () => {
    const c = valueOf(hourlyOptimiser(input), input).npv
    expect(c).toBeGreaterThanOrEqual(valueOf(ruleOfThumb(input), input).npv - 1e-6)
    expect(c).toBeGreaterThanOrEqual(valueOf(monthlyBalance(input), input).npv - 1e-6)
  })

  it('all sizes stay within 0–10 kWp in 0.5 steps', () => {
    for (const choice of [ruleOfThumb(input), monthlyBalance(input), hourlyOptimiser(input)]) {
      expect(choice.kwp).toBeGreaterThanOrEqual(0)
      expect(choice.kwp).toBeLessThanOrEqual(10)
      expect((choice.kwp * 2) % 1).toBe(0)
    }
  })
})

describe('places', () => {
  it('has 40 places with unique ids inside Moldova', () => {
    expect(PLACES).toHaveLength(40)
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(40)
    for (const p of PLACES) {
      expect(p.lat).toBeGreaterThan(45.4)
      expect(p.lat).toBeLessThan(48.5)
      expect(p.lon).toBeGreaterThan(26.6)
      expect(p.lon).toBeLessThan(30.2)
    }
  })

  it('finds the nearest place', () => {
    expect(nearestPlace(47.03, 28.85).id).toBe('chisinau')
    expect(nearestPlace(47.75, 27.92).id).toBe('balti')
  })
})

describe('roof direction factors (measured by the author on PVGIS)', () => {
  it('keeps south as the best direction and east above west in Orhei', () => {
    expect(ORIENTATION.south).toBe(1)
    for (const f of Object.values(ORIENTATION)) {
      expect(f).toBeGreaterThan(0.7)
      expect(f).toBeLessThanOrEqual(1)
    }
    expect(ORIENTATION.southEast).toBeGreaterThan(ORIENTATION.east)
    expect(ORIENTATION.southWest).toBeGreaterThan(ORIENTATION.west)
    expect(ORIENTATION.east).toBeGreaterThan(ORIENTATION.west)
  })
})
