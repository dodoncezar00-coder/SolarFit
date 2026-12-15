/**
 * Physics of the shadow game. The roof is a grid seen from above: x grows to the east, y to the
 * south, one unit = one panel. Obstacles are boxes standing on the ground/roof plane. A point is in
 * shadow when the ray from it towards the sun passes through a box below the box's height.
 */
export const COLS = 10
export const ROWS = 4
export const LATITUDE = 47 // Chișinău

export interface Obstacle {
  kind: 'chimney' | 'tree' | 'house'
  /** footprint: centre and size, in panel units */
  x: number
  y: number
  w: number
  d: number
  /** height above the roof plane, in panel units */
  h: number
}

export interface Level {
  /** solar declination in degrees: +23.4 in June, 0 in March, −23.4 in December */
  declination: number
  obstacles: Obstacle[]
  panels: number
}

const chimney: Obstacle = { kind: 'chimney', x: 6.5, y: 1.5, w: 1, d: 1, h: 1.8 }
const house: Obstacle = { kind: 'house', x: -2.2, y: 2, w: 2.4, d: 5, h: 2.6 }
const tree: Obstacle = { kind: 'tree', x: 12, y: 0.8, w: 1.8, d: 1.8, h: 4.5 }
const poplar: Obstacle = { kind: 'tree', x: 11.4, y: 3.2, w: 1.4, d: 1.4, h: 9 }

export const LEVELS: readonly Level[] = [
  { declination: 23.4, obstacles: [chimney, house, tree], panels: 8 },
  { declination: -23.4, obstacles: [chimney, house, tree], panels: 8 },
  { declination: 0, obstacles: [chimney, house, poplar], panels: 10 },
]

const rad = Math.PI / 180

/** Sun elevation and azimuth (degrees, azimuth from north, clockwise) at a solar hour. */
export function sunPosition(declination: number, solarHour: number, latitude = LATITUDE) {
  const phi = latitude * rad
  const delta = declination * rad
  const H = (solarHour - 12) * 15 * rad
  const sinE = Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.cos(H)
  const elevation = Math.asin(Math.max(-1, Math.min(1, sinE))) / rad
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(delta) * Math.cos(phi)) / rad + 180
  return { elevation, azimuth: (az + 360) % 360 }
}

/** Is the point (px, py) shaded by the box when the sun is at this elevation and azimuth? */
export function inShadow(px: number, py: number, o: Obstacle, elevation: number, azimuth: number): boolean {
  if (elevation <= 0) return true
  const dx = Math.sin(azimuth * rad)
  const dy = -Math.cos(azimuth * rad)
  // ray P + s·(dx, dy) against the footprint rectangle (slab method)
  let sIn = -Infinity
  let sOut = Infinity
  for (const [p, d, lo, hi] of [
    [px, dx, o.x - o.w / 2, o.x + o.w / 2],
    [py, dy, o.y - o.d / 2, o.y + o.d / 2],
  ] as const) {
    if (Math.abs(d) < 1e-12) {
      if (p < lo || p > hi) return false
    } else {
      const a = (lo - p) / d
      const b = (hi - p) / d
      sIn = Math.max(sIn, Math.min(a, b))
      sOut = Math.min(sOut, Math.max(a, b))
    }
  }
  if (sOut < Math.max(sIn, 0)) return false
  const reach = o.h / Math.tan(elevation * rad) // how far the ray travels before rising above the box
  return Math.max(sIn, 0) <= reach
}

/** Sunlight on a south-facing panel tilted 35°, relative units (0 at night). */
export function panelLight(elevation: number, azimuth: number): number {
  if (elevation <= 0) return 0
  const tilt = 35 * rad
  const e = elevation * rad
  const cosTheta = Math.sin(e) * Math.cos(tilt) + Math.cos(e) * Math.sin(tilt) * Math.cos((azimuth - 180) * rad)
  return Math.max(0, cosTheta) * Math.pow(Math.sin(e), 0.3)
}

export const STEP_HOURS = 0.25
export const DAY_START = 4
export const DAY_END = 20

export const isBlocked = (level: Level, cell: number) => {
  const cx = (cell % COLS) + 0.5
  const cy = Math.floor(cell / COLS) + 0.5
  return level.obstacles.some((o) => Math.abs(cx - o.x) < o.w / 2 && Math.abs(cy - o.y) < o.d / 2)
}

/** Light reaching each roof cell at one moment (0 when shaded). */
export function lightAt(level: Level, solarHour: number): number[] {
  const { elevation, azimuth } = sunPosition(level.declination, solarHour)
  const base = panelLight(elevation, azimuth)
  return Array.from({ length: COLS * ROWS }, (_, cell) => {
    if (base === 0 || isBlocked(level, cell)) return 0
    const px = (cell % COLS) + 0.5
    const py = Math.floor(cell / COLS) + 0.5
    return level.obstacles.some((o) => inShadow(px, py, o, elevation, azimuth)) ? 0 : base
  })
}

/** Energy each cell collects over the whole day (relative units). */
export function dailyEnergy(level: Level): number[] {
  const total = new Array(COLS * ROWS).fill(0)
  for (let h = DAY_START; h <= DAY_END; h += STEP_HOURS) {
    lightAt(level, h).forEach((v, i) => (total[i] += v * STEP_HOURS))
  }
  return total
}

/** The best possible layout: the cells with the most daily energy. */
export function bestLayout(level: Level): number[] {
  const e = dailyEnergy(level)
  return e
    .map((v, i) => [v, i] as const)
    .filter(([, i]) => !isBlocked(level, i))
    .sort((a, b) => b[0] - a[0])
    .slice(0, level.panels)
    .map(([, i]) => i)
}

export function score(level: Level, layout: readonly number[]): number {
  const e = dailyEnergy(level)
  const best = bestLayout(level).reduce((s, i) => s + e[i], 0)
  return best > 0 ? layout.reduce((s, i) => s + e[i], 0) / best : 0
}
