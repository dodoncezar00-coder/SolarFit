/**
 * The 40 places SolarFit has PVGIS sun data for: Chișinău, Bălți and district towns across Moldova
 * (right bank of the Dniester and Gagauzia). Coordinates are approximate town centres (±0.05°),
 * typed from a map; at PVGIS resolution a few kilometres make no practical difference.
 */
export interface Place {
  id: string
  name: string
  lat: number
  lon: number
  /** Electricity supplier area: Premier Energy (centre/south) or FEE Nord (north). */
  supplier: 'premier' | 'nord'
}

export const PLACES: readonly Place[] = [
  { id: 'chisinau', name: 'Chișinău', lat: 47.02, lon: 28.83, supplier: 'premier' },
  { id: 'balti', name: 'Bălți', lat: 47.76, lon: 27.93, supplier: 'nord' },
  { id: 'comrat', name: 'Comrat', lat: 46.3, lon: 28.66, supplier: 'premier' },
  { id: 'cahul', name: 'Cahul', lat: 45.9, lon: 28.2, supplier: 'premier' },
  { id: 'ungheni', name: 'Ungheni', lat: 47.21, lon: 27.8, supplier: 'premier' },
  { id: 'soroca', name: 'Soroca', lat: 48.16, lon: 28.3, supplier: 'nord' },
  { id: 'orhei', name: 'Orhei', lat: 47.38, lon: 28.82, supplier: 'premier' },
  { id: 'edinet', name: 'Edineț', lat: 48.17, lon: 27.31, supplier: 'nord' },
  { id: 'briceni', name: 'Briceni', lat: 48.36, lon: 27.08, supplier: 'nord' },
  { id: 'ocnita', name: 'Ocnița', lat: 48.39, lon: 27.44, supplier: 'nord' },
  { id: 'donduseni', name: 'Dondușeni', lat: 48.22, lon: 27.59, supplier: 'nord' },
  { id: 'drochia', name: 'Drochia', lat: 48.03, lon: 27.81, supplier: 'nord' },
  { id: 'riscani', name: 'Rîșcani', lat: 47.95, lon: 27.55, supplier: 'nord' },
  { id: 'glodeni', name: 'Glodeni', lat: 47.77, lon: 27.51, supplier: 'nord' },
  { id: 'falesti', name: 'Fălești', lat: 47.57, lon: 27.71, supplier: 'nord' },
  { id: 'singerei', name: 'Sîngerei', lat: 47.64, lon: 28.14, supplier: 'nord' },
  { id: 'floresti', name: 'Florești', lat: 47.89, lon: 28.3, supplier: 'nord' },
  { id: 'rezina', name: 'Rezina', lat: 47.75, lon: 28.96, supplier: 'premier' },
  { id: 'soldanesti', name: 'Șoldănești', lat: 47.82, lon: 28.8, supplier: 'premier' },
  { id: 'telenesti', name: 'Telenești', lat: 47.5, lon: 28.36, supplier: 'premier' },
  { id: 'calarasi', name: 'Călărași', lat: 47.26, lon: 28.31, supplier: 'premier' },
  { id: 'nisporeni', name: 'Nisporeni', lat: 47.08, lon: 28.18, supplier: 'premier' },
  { id: 'hincesti', name: 'Hîncești', lat: 46.83, lon: 28.59, supplier: 'premier' },
  { id: 'straseni', name: 'Strășeni', lat: 47.14, lon: 28.61, supplier: 'premier' },
  { id: 'criuleni', name: 'Criuleni', lat: 47.21, lon: 29.16, supplier: 'premier' },
  { id: 'anenii-noi', name: 'Anenii Noi', lat: 46.88, lon: 29.23, supplier: 'premier' },
  { id: 'ialoveni', name: 'Ialoveni', lat: 46.94, lon: 28.78, supplier: 'premier' },
  { id: 'causeni', name: 'Căușeni', lat: 46.64, lon: 29.41, supplier: 'premier' },
  { id: 'stefan-voda', name: 'Ștefan Vodă', lat: 46.51, lon: 29.66, supplier: 'premier' },
  { id: 'cimislia', name: 'Cimișlia', lat: 46.52, lon: 28.78, supplier: 'premier' },
  { id: 'basarabeasca', name: 'Basarabeasca', lat: 46.33, lon: 28.96, supplier: 'premier' },
  { id: 'leova', name: 'Leova', lat: 46.48, lon: 28.25, supplier: 'premier' },
  { id: 'cantemir', name: 'Cantemir', lat: 46.28, lon: 28.2, supplier: 'premier' },
  { id: 'taraclia', name: 'Taraclia', lat: 45.9, lon: 28.67, supplier: 'premier' },
  { id: 'ceadir-lunga', name: 'Ceadîr-Lunga', lat: 46.06, lon: 28.83, supplier: 'premier' },
  { id: 'vulcanesti', name: 'Vulcănești', lat: 45.68, lon: 28.4, supplier: 'premier' },
  { id: 'otaci', name: 'Otaci', lat: 48.43, lon: 27.79, supplier: 'nord' },
  { id: 'lipcani', name: 'Lipcani', lat: 48.27, lon: 26.8, supplier: 'nord' },
  { id: 'costesti', name: 'Costești', lat: 47.85, lon: 27.26, supplier: 'nord' },
  { id: 'cupcini', name: 'Cupcini', lat: 48.11, lon: 27.38, supplier: 'nord' },
];

/** Nearest place by straight-line distance on a small map (good enough inside Moldova). */
export function nearestPlace(lat: number, lon: number): Place {
  let best = PLACES[0]
  let bestD = Infinity
  const k = Math.cos((47 * Math.PI) / 180)
  for (const p of PLACES) {
    const d = (p.lat - lat) ** 2 + ((p.lon - lon) * k) ** 2
    if (d < bestD) {
      bestD = d
      best = p
    }
  }
  return best
}
