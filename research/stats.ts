/** Small, dependency-free statistics for the benchmark. */
import { rng } from '../src/utils/solar/random.ts'

export const mean = (xs: readonly number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN)

export function median(xs: readonly number[]): number {
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

export function quantile(xs: readonly number[], q: number): number {
  const s = [...xs].sort((a, b) => a - b)
  const pos = (s.length - 1) * q
  const lo = Math.floor(pos)
  return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (pos - lo)
}

export interface Interval {
  value: number
  low: number
  high: number
}

/**
 * Paired bootstrap: resamples scenarios (with replacement) and recomputes `stat` on the
 * resampled pairs; returns the statistic and its 2.5–97.5 % percentile interval.
 */
export function pairedBootstrap(a: readonly number[], b: readonly number[], stat: (a: number[], b: number[]) => number, resamples = 10_000, seed = 20261215): Interval {
  const n = a.length
  const rand = rng(seed)
  const values: number[] = []
  const ra = new Array<number>(n)
  const rb = new Array<number>(n)
  for (let r = 0; r < resamples; r++) {
    for (let i = 0; i < n; i++) {
      const k = Math.floor(rand() * n)
      ra[i] = a[k]
      rb[i] = b[k]
    }
    values.push(stat(ra, rb))
  }
  return { value: stat([...a], [...b]), low: quantile(values, 0.025), high: quantile(values, 0.975) }
}

export const meanDiff = (a: number[], b: number[]) => mean(a) - mean(b)
export const ratioOfMeans = (a: number[], b: number[]) => mean(a) / mean(b)
