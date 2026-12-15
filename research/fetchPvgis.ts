// Downloads hourly PV output for 1 kWp (south, 35° tilt, 14 % system loss) from the EU's PVGIS 5.3
// (SARAH3 radiation + ERA5 weather) for every SolarFit place, 2015–2023, and stores it compactly.
// Run once:  npm run data:fetch      (about 40 requests of ~7 MB; PVGIS allows 30 calls per second)
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { PLACES } from '../src/utils/solar/locations.ts'

const START = 2015
const END = 2023
const DESIGN_END = 2019 // the website ships the design years only (2015–2019)
const out = new URL('./data/pv/', import.meta.url)
const pub = new URL('../public/data/pv/', import.meta.url)
mkdirSync(out, { recursive: true })
mkdirSync(pub, { recursive: true })

interface Row {
  time: string
  P: number
}

const meta: Record<string, unknown> = {
  source: 'PVGIS 5.3 seriescalc, https://re.jrc.ec.europa.eu/api/v5_3/seriescalc',
  radiationDb: 'PVGIS-SARAH3',
  settings: { peakpower: 1, loss: 14, angle: 35, aspect: 0, years: [START, END] },
  units: 'W per kWp, hourly average, UTC hours (Uint16 little-endian, one value per hour)',
  fetchedAt: new Date().toISOString(),
  places: {} as Record<string, unknown>,
}

for (const place of PLACES) {
  const url =
    `https://re.jrc.ec.europa.eu/api/v5_3/seriescalc?lat=${place.lat}&lon=${place.lon}` +
    `&startyear=${START}&endyear=${END}&pvcalculation=1&peakpower=1&loss=14&angle=35&aspect=0` +
    `&outputformat=json&raddatabase=PVGIS-SARAH3`
  let text = ''
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      const res = await fetch(url)
      if (res.ok) {
        text = await res.text()
        break
      }
      console.warn(`${place.id}: HTTP ${res.status}, retry ${attempt}`)
    } catch (err) {
      // PVGIS sometimes drops the connection mid-download; wait and ask again
      console.warn(`${place.id}: ${(err as Error).message}, retry ${attempt}`)
    }
    await new Promise((r) => setTimeout(r, 3000 * attempt))
  }
  if (!text) throw new Error(`could not download ${place.id}`)
  const json = JSON.parse(text) as { inputs: { location: { elevation: number } }; outputs: { hourly: Row[] } }
  const rows = json.outputs.hourly
  const all = new Uint16Array(rows.length)
  const yearly: Record<number, number> = {}
  let designHours = 0
  rows.forEach((r, i) => {
    const w = Math.max(0, Math.min(65535, Math.round(r.P)))
    all[i] = w
    const y = Number(r.time.slice(0, 4))
    yearly[y] = (yearly[y] ?? 0) + w / 1000
    if (y <= DESIGN_END) designHours = i + 1
  })
  writeFileSync(new URL(`${place.id}.bin`, out), Buffer.from(all.buffer))
  writeFileSync(new URL(`${place.id}.bin`, pub), Buffer.from(all.buffer, 0, designHours * 2))
  ;(meta.places as Record<string, unknown>)[place.id] = {
    hours: rows.length,
    designHours,
    first: rows[0].time,
    last: rows[rows.length - 1].time,
    elevation: json.inputs.location.elevation,
    kWhPerKwpByYear: Object.fromEntries(Object.entries(yearly).map(([y, v]) => [y, Math.round(v)])),
    responseSha256: createHash('sha256').update(text).digest('hex'),
  }
  console.log(`${place.id}: ${rows.length} h, ${Object.values(yearly).map((v) => Math.round(v)).join(' ')} kWh/kWp`)
  await new Promise((r) => setTimeout(r, 300))
}

writeFileSync(new URL('meta.json', out), JSON.stringify(meta, null, 2) + '\n')
writeFileSync(new URL('meta.json', pub), JSON.stringify(meta, null, 2) + '\n')
console.log('done')
