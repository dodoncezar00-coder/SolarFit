import { defaultEcon, npv, yearlySavings, type Econ } from './economics.ts'
import { monthlyTotals, simulate } from './simulate.ts'

/** What a sizing method may look at: design-period sun and load, and the tariff of the home's area. */
export interface SizingInput {
  /** PV output, W per kWp, per hour */
  pv: ArrayLike<number>
  /** home use, kWh per hour, same hours */
  load: ArrayLike<number>
  startUtcMs: number
  tariff: number
  econ?: Econ
  /** largest system that fits (roof or connection); default and benchmark: 10 kWp */
  maxKwp?: number
}

export interface Choice {
  kwp: number
  batteryKwh: number
}

export type MethodId = 'rule' | 'monthly' | 'hourly'
export const METHODS: readonly MethodId[] = ['rule', 'monthly', 'hourly']

export const MAX_KWP = 10
export const KWP_STEP = 0.5
export const BATTERY_OPTIONS = [0, 5, 10] as const
const SIZES = Array.from({ length: MAX_KWP / KWP_STEP + 1 }, (_, i) => i * KWP_STEP)
const sizesFor = (input: SizingInput) => SIZES.filter((k) => k <= (input.maxKwp ?? MAX_KWP) + 1e-9)

const sum = (xs: ArrayLike<number>) => {
  let s = 0
  for (let i = 0; i < xs.length; i++) s += xs[i]
  return s
}
const years = (input: SizingInput) => Math.min(input.pv.length, input.load.length) / 8766

/** A — installer rule of thumb: cover the yearly use, assuming 1,200 kWh per kWp. */
export function ruleOfThumb(input: SizingInput): Choice {
  const annual = sum(input.load) / years(input)
  const cap = Math.floor((input.maxKwp ?? MAX_KWP) / KWP_STEP) * KWP_STEP
  const kwp = Math.min(cap, Math.round(annual / 1200 / KWP_STEP) * KWP_STEP)
  return { kwp, batteryKwh: 0 }
}

/** B — monthly balance: within a month, all PV up to that month's use counts as used at home. */
export function monthlyBalance(input: SizingInput): Choice {
  const e = input.econ ?? defaultEcon()
  const y = years(input)
  const pvM = monthlyTotals(input.pv, input.startUtcMs, 1 / 1000 / y) // kWh per kWp, per average month
  const loadM = monthlyTotals(input.load, input.startUtcMs, 1 / y)
  let best: Choice = { kwp: 0, batteryKwh: 0 }
  let bestValue = 0
  for (const kwp of sizesFor(input)) {
    let self = 0
    let exp = 0
    for (let m = 0; m < 12; m++) {
      const gen = pvM[m] * kwp
      const used = Math.min(gen, loadM[m])
      self += used
      exp += gen - used
    }
    const value = npv(kwp, 0, yearlySavings(self, exp, input.tariff, e), e)
    if (value > bestValue) {
      bestValue = value
      best = { kwp, batteryKwh: 0 }
    }
  }
  return best
}

/** C — SolarFit: simulate every hour for every size and battery, keep the best 20-year value. */
export function hourlyOptimiser(input: SizingInput): Choice {
  const e = input.econ ?? defaultEcon()
  let best: Choice = { kwp: 0, batteryKwh: 0 }
  let bestValue = 0
  for (const batteryKwh of BATTERY_OPTIONS) {
    for (const kwp of sizesFor(input)) {
      if (kwp === 0 && batteryKwh > 0) continue // a battery with no panels earns nothing under net billing
      const f = simulate(input.pv, input.load, kwp, batteryKwh)
      const value = npv(kwp, batteryKwh, yearlySavings(f.self, f.export, input.tariff, e), e)
      if (value > bestValue) {
        bestValue = value
        best = { kwp, batteryKwh }
      }
    }
  }
  return best
}

export const SIZE_WITH: Record<MethodId, (input: SizingInput) => Choice> = {
  rule: ruleOfThumb,
  monthly: monthlyBalance,
  hourly: hourlyOptimiser,
}

/** Value (lei, 20-year NPV) of a chosen system when it meets the given sun and load. */
export function valueOf(choice: Choice, input: SizingInput): { npv: number; savings: number; selfShare: number } {
  const e = input.econ ?? defaultEcon()
  if (choice.kwp === 0 && choice.batteryKwh === 0) return { npv: 0, savings: 0, selfShare: 0 }
  const f = simulate(input.pv, input.load, choice.kwp, choice.batteryKwh)
  const savings = yearlySavings(f.self, f.export, input.tariff, e)
  return { npv: npv(choice.kwp, choice.batteryKwh, savings, e), savings, selfShare: f.pv > 0 ? (f.pv - f.export) / f.pv : 0 }
}

export interface GridPoint extends Choice {
  npv: number
  savings: number
  flows: ReturnType<typeof simulate>
}

/** Every size × battery option with its 20-year value (used by the planner's chart). */
export function valueGrid(input: SizingInput): GridPoint[] {
  const e = input.econ ?? defaultEcon()
  const out: GridPoint[] = []
  for (const batteryKwh of BATTERY_OPTIONS) {
    for (const kwp of sizesFor(input)) {
      if (kwp === 0 && batteryKwh > 0) continue
      const flows = simulate(input.pv, input.load, kwp, batteryKwh)
      const savings = kwp === 0 ? 0 : yearlySavings(flows.self, flows.export, input.tariff, e)
      out.push({ kwp, batteryKwh, npv: npv(kwp, batteryKwh, savings, e), savings, flows })
    }
  }
  return out
}
