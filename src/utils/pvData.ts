/** Loads the design-period (2015–2019) hourly PV series of a place from /data/pv/<id>.bin, once. */
const cache = new Map<string, Promise<Uint16Array>>()

export const DESIGN_START = Date.UTC(2015, 0, 1)

export function loadPv(id: string): Promise<Uint16Array> {
  let p = cache.get(id)
  if (!p) {
    p = fetch(`/data/pv/${id}.bin`).then(async (res) => {
      if (!res.ok) throw new Error(`PV data for ${id}: HTTP ${res.status}`)
      return new Uint16Array(await res.arrayBuffer())
    })
    p.catch(() => cache.delete(id))
    cache.set(id, p)
  }
  return p
}

export interface PlaceMeta {
  kWhPerKwpByYear: Record<string, number>
  elevation: number
}

let metaPromise: Promise<Record<string, PlaceMeta>> | null = null
export function loadMeta(): Promise<Record<string, PlaceMeta>> {
  metaPromise ??= fetch('/data/pv/meta.json')
    .then((r) => r.json())
    .then((m: { places: Record<string, PlaceMeta> }) => m.places)
  return metaPromise
}

/** Average over all days of the given month: hourly PV (W per kWp) and load (kWh), by local hour. */
export function averageDay(series: ArrayLike<number>, month: number, startUtcMs: number, utcOffset = 2): number[] {
  const sums = new Array(24).fill(0)
  const counts = new Array(24).fill(0)
  for (let i = 0; i < series.length; i++) {
    const d = new Date(startUtcMs + (i + utcOffset) * 3_600_000)
    if (d.getUTCMonth() !== month) continue
    const h = d.getUTCHours()
    sums[h] += series[i]
    counts[h]++
  }
  return sums.map((s, h) => (counts[h] ? s / counts[h] : 0))
}
