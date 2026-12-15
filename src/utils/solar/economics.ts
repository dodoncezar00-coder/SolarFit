/**
 * Money inputs, fixed in research/PREREGISTRATION.md before the benchmark ran.
 * Sources and status are listed there and on the Research page.
 */
export const ECON = {
  tariff: { premier: 4.58, nord: 4.99 }, // lei/kWh, ANRE 25 Nov 2026 (press reports)
  exportCredit: 2.87, // lei/kWh, mean Premier Energy prosumer purchase price Jan–Oct 2026
  pvEurPerKwp: 780,
  pvFixedEur: 500,
  batteryEurPerKwh: 300,
  hybridPremiumEur: 600,
  batteryLifeYears: 10,
  leiPerEur: 19.8,
  years: 20,
  discount: 0.05,
  degradation: 0.005,
  upkeepShare: 0.01, // of PV cost, per year
} as const

export interface Econ {
  tariff: { premier: number; nord: number }
  exportCredit: number
  pvEurPerKwp: number
  pvFixedEur: number
  batteryEurPerKwh: number
  hybridPremiumEur: number
  batteryLifeYears: number
  leiPerEur: number
  years: number
  discount: number
  degradation: number
  upkeepShare: number
}

export const defaultEcon = (): Econ => ({ ...ECON, tariff: { ...ECON.tariff } })

/** Up-front cost in lei. */
export function capexLei(kwp: number, batteryKwh: number, e: Econ = defaultEcon()): number {
  const pv = kwp > 0 ? e.pvEurPerKwp * kwp + e.pvFixedEur : 0
  const bat = batteryKwh > 0 ? e.batteryEurPerKwh * batteryKwh + e.hybridPremiumEur : 0
  return (pv + bat) * e.leiPerEur
}

/** Yearly money saved (lei) from energy used at home and energy exported, under net billing. */
export function yearlySavings(selfKwh: number, exportKwh: number, tariff: number, e: Econ = defaultEcon()): number {
  return selfKwh * tariff + exportKwh * e.exportCredit
}

/** 20-year net present value (lei) of a system with the given first-year savings. */
export function npv(kwp: number, batteryKwh: number, firstYearSavings: number, e: Econ = defaultEcon()): number {
  if (kwp <= 0 && batteryKwh <= 0) return 0
  const upkeep = kwp > 0 ? (e.pvEurPerKwp * kwp + e.pvFixedEur) * e.upkeepShare * e.leiPerEur : 0
  let value = -capexLei(kwp, batteryKwh, e)
  for (let t = 1; t <= e.years; t++) {
    value += (firstYearSavings * (1 - e.degradation) ** (t - 1) - upkeep) / (1 + e.discount) ** t
  }
  if (batteryKwh > 0) value -= (e.batteryEurPerKwh * batteryKwh * e.leiPerEur) / (1 + e.discount) ** e.batteryLifeYears
  return value
}

/** Simple payback in years (first year the cumulative undiscounted savings pass the cost), or null. */
export function paybackYears(kwp: number, batteryKwh: number, firstYearSavings: number, e: Econ = defaultEcon()): number | null {
  const cost = capexLei(kwp, batteryKwh, e)
  if (cost <= 0) return null
  const upkeep = kwp > 0 ? (e.pvEurPerKwp * kwp + e.pvFixedEur) * e.upkeepShare * e.leiPerEur : 0
  let sum = 0
  for (let t = 1; t <= e.years; t++) {
    const prev = sum
    sum += firstYearSavings * (1 - e.degradation) ** (t - 1) - upkeep
    if (batteryKwh > 0 && t === e.batteryLifeYears) sum -= e.batteryEurPerKwh * batteryKwh * e.leiPerEur
    if (sum >= cost) return t - 1 + (cost - prev) / (sum - prev)
  }
  return null
}
