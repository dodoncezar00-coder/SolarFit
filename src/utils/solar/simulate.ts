/**
 * Hour-by-hour energy balance of a home with solar panels and an optional battery.
 * pv: PV output in W per kWp for each hour (PVGIS); load: home use in kWh for the same hours.
 */
export interface Battery {
  /** usable capacity, kWh */
  kwh: number
  roundTrip: number
  minShare: number
  /** max charge/discharge power as a share of capacity per hour (0.5 = 0.5 C) */
  cRate: number
}

export const BATTERY_DEFAULTS = { roundTrip: 0.9, minShare: 0.1, cRate: 0.5 }

export interface Flows {
  /** kWh per average year (8,766 h) */
  pv: number
  load: number
  /** used at home, directly or through the battery */
  self: number
  export: number
  import: number
}

const HOURS_PER_YEAR = 8766

export function simulate(pv: ArrayLike<number>, load: ArrayLike<number>, kwp: number, batteryKwh = 0, opts = BATTERY_DEFAULTS): Flows {
  const n = Math.min(pv.length, load.length)
  const eff = Math.sqrt(opts.roundTrip) // charging and discharging each lose half (in log terms)
  const cap = batteryKwh
  const floor = cap * opts.minShare
  const pMax = cap * opts.cRate
  let soc = floor
  let pvSum = 0
  let loadSum = 0
  let exp = 0
  let imp = 0
  const scale = kwp / 1000
  for (let i = 0; i < n; i++) {
    const gen = pv[i] * scale
    const use = load[i]
    pvSum += gen
    loadSum += use
    let net = gen - use
    if (cap > 0) {
      if (net > 0) {
        const charge = Math.min(net, pMax, (cap - soc) / eff)
        soc += charge * eff
        net -= charge
      } else if (net < 0) {
        const give = Math.min(-net, pMax, (soc - floor) * eff)
        soc -= give / eff
        net += give
      }
    }
    if (net > 0) exp += net
    else imp -= net
  }
  const k = HOURS_PER_YEAR / n
  return { pv: pvSum * k, load: loadSum * k, self: (loadSum - imp) * k, export: exp * k, import: imp * k }
}

/** Monthly totals (kWh) of a series, using the calendar of hours starting at startUtcMs (UTC months). */
export function monthlyTotals(series: ArrayLike<number>, startUtcMs: number, factor = 1): Float64Array {
  const out = new Float64Array(12)
  const start = new Date(startUtcMs)
  let month = start.getUTCMonth()
  let next = Date.UTC(start.getUTCFullYear(), month + 1, 1)
  let t = startUtcMs
  for (let i = 0; i < series.length; i++, t += 3_600_000) {
    while (t >= next) {
      month = (month + 1) % 12
      const d = new Date(next)
      next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)
    }
    out[month] += series[i] * factor
  }
  return out
}
