/**
 * How much energy a roof makes compared with a south roof.
 * Measured by Cezar Dodon on PVGIS 5.3 (Orhei, 1 kWp, 35°, PVGIS-SARAH3), 17 Dec 2026.
 * See docs/ORIENTATION.md.
 */
export const ORIENTATION = {
  south: 1,
  southEast: 0.945,
  southWest: 0.938,
  east: 0.798,
  west: 0.786,
} as const

export type Orientation = keyof typeof ORIENTATION
