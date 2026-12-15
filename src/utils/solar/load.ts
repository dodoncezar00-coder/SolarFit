import { normal, rng } from './random.ts'

/**
 * Synthetic household electricity use, one value (kWh) per hour.
 * No public hourly metering data for Moldovan homes was found, so these shapes are assumptions:
 * they follow the usual European pattern (morning and evening peaks, more in winter) and are
 * declared as such in the research documents.
 */
export type Archetype = 'family' | 'homeDay' | 'electric'

export const ARCHETYPES: readonly Archetype[] = ['family', 'homeDay', 'electric']

/** Annual consumption range (kWh) used when a scenario is drawn. */
export const ANNUAL_RANGE: Record<Archetype, [number, number]> = {
  family: [1800, 4000],
  homeDay: [1500, 3500],
  electric: [3500, 7000],
}

// Relative use per local hour 0–23.
const FAMILY_WEEKDAY = [0.25, 0.2, 0.2, 0.2, 0.2, 0.3, 0.7, 1.0, 0.6, 0.3, 0.25, 0.25, 0.3, 0.3, 0.25, 0.3, 0.5, 0.9, 1.3, 1.5, 1.4, 1.1, 0.7, 0.4]
const FAMILY_WEEKEND = [0.3, 0.25, 0.2, 0.2, 0.2, 0.25, 0.4, 0.7, 1.0, 1.1, 1.0, 1.0, 1.1, 0.9, 0.8, 0.8, 0.9, 1.1, 1.3, 1.4, 1.3, 1.0, 0.7, 0.4]
const HOME_DAY = [0.3, 0.25, 0.2, 0.2, 0.2, 0.3, 0.5, 0.8, 1.0, 1.0, 1.0, 1.1, 1.2, 1.0, 0.9, 0.9, 1.0, 1.1, 1.3, 1.3, 1.2, 1.0, 0.7, 0.45]

/** Hours between UTC and Moldovan local time (winter time; daylight saving ignored on purpose). */
export const UTC_OFFSET = 2

/** Relative use in one hour, before random variation. month 0–11, weekday 0 = Sunday. */
export function shapeAt(arch: Archetype, hour: number, month: number, weekday: number): number {
  const weekend = weekday === 0 || weekday === 6
  const winter = 1 + 0.2 * Math.cos((2 * Math.PI * month) / 12) // January highest, July lowest
  if (arch === 'homeDay') return HOME_DAY[hour] * winter
  const base = (weekend ? FAMILY_WEEKEND : FAMILY_WEEKDAY)[hour] * winter
  if (arch === 'family') return base
  // electric-heavy: water heater morning and evening, air conditioning on summer afternoons
  const boiler = (hour >= 6 && hour <= 8) || (hour >= 19 && hour <= 22) ? 0.45 : 0
  const summer = month === 6 ? 1 : month === 5 || month === 7 ? 0.7 : 0
  const ac = hour >= 12 && hour <= 19 ? 1.3 * summer : 0
  return base + boiler + ac
}

/**
 * Hourly load (kWh) for `hours` hours starting at `startUtcMs`, scaled so that one average year
 * (8,766 h) uses `annualKwh`. Random day-to-day and hour-to-hour variation comes from `seed`.
 */
export function makeLoad(arch: Archetype, annualKwh: number, startUtcMs: number, hours: number, seed: number): Float64Array {
  const rand = rng(seed)
  const out = new Float64Array(hours)
  let dayFactor = 1
  let total = 0
  for (let i = 0; i < hours; i++) {
    const d = new Date(startUtcMs + (i + UTC_OFFSET) * 3_600_000)
    const hour = d.getUTCHours()
    if (i === 0 || hour === 0) dayFactor = Math.exp(0.15 * normal(rand) - 0.15 ** 2 / 2)
    const noise = Math.exp(0.35 * normal(rand) - 0.35 ** 2 / 2)
    const v = shapeAt(arch, hour, d.getUTCMonth(), d.getUTCDay()) * dayFactor * noise
    out[i] = v
    total += v
  }
  const scale = (annualKwh * hours) / 8766 / total
  for (let i = 0; i < hours; i++) out[i] *= scale
  return out
}
