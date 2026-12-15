// Figures (SVG) and tables (HTML) for the MoldSEF documents and the poster, built from the result files.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const read = (f) => JSON.parse(fs.readFileSync(path.join(here, '../../research/results', f), 'utf8'))
export const e1 = read('benchmark.json')
export const e2 = read('benchmark_exp2.json')

export const KEYS = ['rule', 'monthly', 'hourly', 'oracle']
export const NAMES = { rule: 'A · rule of thumb', monthly: 'B · monthly balance', hourly: 'C · SolarFit hourly', oracle: 'hindsight optimum' }
const COL = { rule: '#b8ae96', monthly: '#7aa63a', hourly: '#20201b', oracle: '#d08a2e' }

export const n0 = (x) => Math.round(x).toLocaleString('en-US')
export const n1 = (x) => x.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
export const pct = (x, d = 1) => `${(x * 100).toFixed(d)} %`
const font = `font-family="Times New Roman, serif"`

/** Figure 1: mean 20-year NPV per method in both experiments (grouped bars). */
export function figNpv(width = 640, height = 250) {
  const groups = [
    ['Experiment 1 · credit 2.87 lei/kWh', e1.summary],
    ['Experiment 2 · credit 1.19 lei/kWh', e2.summary],
  ]
  const max = Math.max(...groups.flatMap(([, s]) => KEYS.map((k) => s[k].meanNpv)))
  const pad = { l: 58, r: 10, t: 14, b: 40 }
  const gw = (width - pad.l - pad.r) / groups.length
  const bw = (gw - 40) / KEYS.length
  const y = (v) => pad.t + (1 - v / max) * (height - pad.t - pad.b)
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" ${font}>`
  for (const f of [0, 0.25, 0.5, 0.75, 1]) {
    s += `<line x1="${pad.l}" x2="${width - pad.r}" y1="${y(max * f)}" y2="${y(max * f)}" stroke="#ddd"/>`
    s += `<text x="${pad.l - 6}" y="${y(max * f) + 4}" font-size="11" text-anchor="end">${n0((max * f) / 1000)}k</text>`
  }
  groups.forEach(([label, sum], g) => {
    KEYS.forEach((k, i) => {
      const x = pad.l + g * gw + 20 + i * bw
      const v = sum[k].meanNpv
      s += `<rect x="${x}" y="${y(v)}" width="${bw - 6}" height="${y(0) - y(v)}" fill="${COL[k]}"/>`
      s += `<text x="${x + (bw - 6) / 2}" y="${y(v) - 4}" font-size="10.5" text-anchor="middle">${n0(v / 1000)}k</text>`
    })
    s += `<text x="${pad.l + g * gw + gw / 2}" y="${height - 22}" font-size="12" text-anchor="middle">${label}</text>`
  })
  KEYS.forEach((k, i) => {
    s += `<rect x="${pad.l + i * 150}" y="${height - 12}" width="12" height="9" fill="${COL[k]}"/><text x="${pad.l + i * 150 + 16}" y="${height - 4}" font-size="11">${NAMES[k]}</text>`
  })
  s += `<text x="12" y="${pad.t + 80}" font-size="11" transform="rotate(-90 12 ${pad.t + 80})" text-anchor="middle">mean 20-year NPV, lei</text>`
  return s + '</svg>'
}

/** Figure 2: exploratory sweep of the export credit. */
export function figSweep(width = 640, height = 240) {
  const sw = e2.sweep
  const pad = { l: 58, r: 12, t: 12, b: 36 }
  const xs = sw.map((d) => d.exportCredit)
  const max = Math.max(...sw.map((d) => d.meanNpv.oracle))
  const x = (v) => pad.l + ((v - xs[0]) / (xs.at(-1) - xs[0])) * (width - pad.l - pad.r)
  const y = (v) => pad.t + (1 - v / max) * (height - pad.t - pad.b)
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" ${font}>`
  for (const f of [0, 0.5, 1]) {
    s += `<line x1="${pad.l}" x2="${width - pad.r}" y1="${y(max * f)}" y2="${y(max * f)}" stroke="#ddd"/>`
    s += `<text x="${pad.l - 6}" y="${y(max * f) + 4}" font-size="11" text-anchor="end">${n0((max * f) / 1000)}k</text>`
  }
  for (const v of xs) s += `<text x="${x(v)}" y="${height - 20}" font-size="10.5" text-anchor="middle">${v.toFixed(2)}</text>`
  s += `<text x="${(pad.l + width) / 2}" y="${height - 4}" font-size="11.5" text-anchor="middle">net billing credit for exported energy, lei/kWh (2026 average: 2.87)</text>`
  for (const k of ['rule', 'monthly', 'hourly']) {
    const dash = k === 'monthly' ? ' stroke-dasharray="6 4"' : ''
    s += `<polyline fill="none" stroke="${COL[k]}" stroke-width="${k === 'hourly' ? 2.6 : 2}"${dash} points="${sw.map((d) => `${x(d.exportCredit)},${y(d.meanNpv[k])}`).join(' ')}"/>`
  }
  ;['rule', 'monthly', 'hourly'].forEach((k, i) => {
    s += `<rect x="${pad.l + 10}" y="${pad.t + 6 + i * 15}" width="14" height="3" fill="${COL[k]}"/><text x="${pad.l + 28}" y="${pad.t + 11 + i * 15}" font-size="11">${NAMES[k]}</text>`
  })
  return s + '</svg>'
}

/** Figure 3: battery confusion matrices (experiment 2) and run time per method (experiment 1). */
export function figConfusionLatency(width = 640, height = 150) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" ${font}>`
  ;['rule', 'monthly', 'hourly'].forEach((k, i) => {
    const c = e2.confusion[k]
    const x0 = 8 + i * 135
    s += `<text x="${x0}" y="14" font-size="11.5" font-weight="bold">${NAMES[k].split(' · ')[0]} (acc. ${pct(c.accuracy)})</text>`
    const cells = [
      [c.tp, 'TP'],
      [c.fp, 'FP'],
      [c.fn, 'FN'],
      [c.tn, 'TN'],
    ]
    cells.forEach(([v, l], j) => {
      const cx = x0 + (j % 2) * 56
      const cy = 22 + Math.floor(j / 2) * 44
      const good = l === 'TP' || l === 'TN'
      s += `<rect x="${cx}" y="${cy}" width="52" height="40" fill="${good ? '#e3f6c4' : v ? '#f6c9ae' : '#f1eee6'}" stroke="#999" stroke-width="0.5"/>`
      s += `<text x="${cx + 26}" y="${cy + 18}" font-size="14" text-anchor="middle">${v}</text><text x="${cx + 26}" y="${cy + 33}" font-size="9.5" text-anchor="middle">${l}</text>`
    })
  })
  s += `<text x="8" y="${height - 6}" font-size="10">rows: method says buy / skip · columns: hindsight buy / skip</text>`
  const x0 = 430
  s += `<text x="${x0}" y="14" font-size="11.5" font-weight="bold">Median run time per home (ms, log scale)</text>`
  const lat = e1.latency
  const lmax = Math.log10(250)
  const lmin = Math.log10(0.01)
  ;['rule', 'monthly', 'hourly'].forEach((k, i) => {
    const v = lat[k].median
    const w = ((Math.log10(v) - lmin) / (lmax - lmin)) * 190
    s += `<text x="${x0}" y="${38 + i * 32}" font-size="10.5">${NAMES[k].split(' · ')[0]}</text>`
    s += `<rect x="${x0 + 14}" y="${28 + i * 32}" width="${w}" height="14" fill="${COL[k]}"/>`
    s += `<text x="${x0 + 18 + w}" y="${39 + i * 32}" font-size="10.5">${v < 1 ? v.toFixed(2) : v.toFixed(1)}</text>`
  })
  s += `<line x1="${x0 + 14 + 190}" x2="${x0 + 14 + 190}" y1="24" y2="122" stroke="#c33" stroke-dasharray="3 3"/><text x="${x0 + 200}" y="${height - 6}" font-size="10" text-anchor="end">limit H5: 250 ms</text>`
  return s + '</svg>'
}

/** Figure 4: system architecture. */
export function figArchitecture(width = 640, height = 210) {
  const box = (x, y, w, h, title, sub, dark = false) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${dark ? '#20201b' : '#f3f0e8'}" stroke="#20201b"/><text x="${x + w / 2}" y="${y + 18}" font-size="12" font-weight="bold" text-anchor="middle" fill="${dark ? '#d4ff8f' : '#000'}">${title}</text><text x="${x + w / 2}" y="${y + 34}" font-size="10.5" text-anchor="middle" fill="${dark ? '#efebe1' : '#333'}">${sub}</text>`
  const arrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#20201b" marker-end="url(#a)"/>`
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" ${font}><defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#20201b"/></marker></defs>`
  s += box(8, 10, 150, 44, 'PVGIS 5.3 (EU JRC)', 'hourly PV, 40 places, 2015–23')
  s += box(8, 82, 150, 44, 'Load model', '3 household types, seeded')
  s += box(8, 154, 150, 44, 'Prices (ANRE, Premier)', 'tariff, credit, € costs')
  s += box(220, 60, 190, 90, 'Sizing engine (TypeScript)', 'simulate · net billing · NPV', true)
  s += `<text x="315" y="120" font-size="10.5" text-anchor="middle" fill="#efebe1">methods A, B, C · 63 options</text><text x="315" y="136" font-size="10.5" text-anchor="middle" fill="#efebe1">36 unit tests</text>`
  s += box(470, 10, 162, 44, 'Web app (React)', 'planner · atlas · game')
  s += box(470, 82, 162, 44, 'Benchmark (Node)', '120 homes · 2 experiments')
  s += box(470, 154, 162, 44, 'Documents & poster', 'built from result files')
  s += arrow(158, 32, 220, 85) + arrow(158, 104, 220, 105) + arrow(158, 176, 220, 125)
  s += arrow(410, 85, 470, 32) + arrow(410, 105, 470, 104) + arrow(560, 126, 560, 154)
  return s + '</svg>'
}

export function tableResults(exp) {
  const s = exp.summary
  const rows = KEYS.map(
    (k) =>
      `<tr><td>${NAMES[k]}</td><td>${n0(s[k].meanNpv)}</td><td>${n1(s[k].meanKwp)}</td><td>${pct(s[k].batteryShare, 0)}</td><td>${n1(s[k].medianPayback)}</td><td>${pct(s[k].meanSelfShare, 0)}</td></tr>`,
  ).join('')
  return `<table class="tight"><thead><tr><th>Method</th><th>Mean NPV, lei</th><th>Mean kWp</th><th>Battery</th><th>Median payback, years</th><th>PV used at home</th></tr></thead><tbody>${rows}</tbody></table>`
}

export function tableHypotheses() {
  const ci = (d) => `${n0(d.value)} [${n0(d.low)}; ${n0(d.high)}]`
  const r = [
    ['H1', 'C − A ≥ 10 % of |A|', `${ci(e1.hypotheses.H1.diffLei)} lei (+${pct(e1.hypotheses.H1.gain, 0)})`, e1.hypotheses.H1.verdict],
    ['H2', 'C − B ≥ 5 % of |B|', `${ci(e1.hypotheses.H2.diffLei)} lei (${pct(e1.hypotheses.H2.gain, 1)})`, e1.hypotheses.H2.verdict],
    ['H3', 'C ÷ optimum ≥ 0.95', e1.hypotheses.H3.ratio.value.toFixed(3), e1.hypotheses.H3.verdict + ' (trivially)'],
    ['H4', 'battery accuracy ≥ 90 %', pct(e1.hypotheses.H4.accuracy, 1), e1.hypotheses.H4.verdict + ' (trivially)'],
    ['H5', 'median time < 250 ms', `${e1.hypotheses.H5.medianMs.toFixed(1)} ms`, e1.hypotheses.H5.verdict],
    ['H6', 'C − B ≥ 5 % of |B| (credit 1.19)', `${ci(e2.hypotheses.H6.diffLei)} lei (+${pct(e2.hypotheses.H6.gain, 1)})`, e2.hypotheses.H6.verdict],
    ['H7', 'C − A ≥ 10 % of |A| (credit 1.19)', `${ci(e2.hypotheses.H7.diffLei)} lei (+${pct(e2.hypotheses.H7.gain, 0)})`, e2.hypotheses.H7.verdict],
    ['H8', 'C ÷ optimum ≥ 0.95 (credit 1.19)', `${e2.hypotheses.H8.ratio.value.toFixed(3)} [${e2.hypotheses.H8.ratio.low.toFixed(3)}; ${e2.hypotheses.H8.ratio.high.toFixed(3)}]`, e2.hypotheses.H8.verdict],
    ['H9', 'battery accuracy ≥ 90 % (credit 1.19)', pct(e2.hypotheses.H9.accuracy, 1), e2.hypotheses.H9.verdict],
  ]
  return `<table class="tight"><thead><tr><th>#</th><th>Registered test</th><th>Result (95 % CI)</th><th>Verdict</th></tr></thead><tbody>${r.map((x) => `<tr>${x.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`
}

export function tableSweep() {
  const rows = e2.sweep
    .map((d) => `<tr><td>${d.exportCredit.toFixed(2)}</td><td>${n0(d.meanNpv.rule)}</td><td>${n0(d.meanNpv.monthly)}</td><td>${n0(d.meanNpv.hourly)}</td><td>${pct(d.meanNpv.hourly / d.meanNpv.monthly - 1, 1)}</td><td>${n1(d.meanKwp.monthly)} / ${n1(d.meanKwp.hourly)}</td><td>${pct(d.batteryShare, 0)}</td></tr>`)
    .join('')
  return `<table class="tight"><thead><tr><th>Credit, lei/kWh</th><th>A, lei</th><th>B, lei</th><th>C, lei</th><th>C vs B</th><th>kWp B / C</th><th>C buys battery</th></tr></thead><tbody>${rows}</tbody></table>`
}

export function tableCosts() {
  const e = e1.econ
  const pv5 = (e.pvEurPerKwp * 5 + e.pvFixedEur) * e.leiPerEur
  const pv10 = (e.pvEurPerKwp * 10 + e.pvFixedEur) * e.leiPerEur
  const r = [
    ['5 kWp system (780 €/kWp + 500 €)', `${n0(pv5)} lei`],
    ['10 kWp system (household limit)', `${n0(pv10)} lei`],
    ['5 kWh battery + hybrid inverter (assumption)', `${n0((e.batteryEurPerKwh * 5 + e.hybridPremiumEur) * e.leiPerEur)} lei`],
    ['SolarFit (this project)', '0 lei to use; built for US$24 (AI assistant) + about 6 hours; free hosting'],
    ['PVsyst Professional (engineering)', '≈ CHF 700 per year (secondary sources)'],
    ['Aurora Solar Basic (installers)', '≈ US$159 per user per month (vendor page, as reported)'],
  ]
  return `<table class="tight"><thead><tr><th>Item</th><th>Cost</th></tr></thead><tbody>${r.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>`
}
