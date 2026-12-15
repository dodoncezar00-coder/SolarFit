// The registered SolarFit benchmark (see research/PREREGISTRATION.md).
// Run:  npm run benchmark      → research/results/benchmark.json (+ a smaller summary for the website)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { cpus } from 'node:os'
import { performance } from 'node:perf_hooks'
import { defaultEcon, paybackYears, type Econ } from '../src/utils/solar/economics.ts'
import { ANNUAL_RANGE, ARCHETYPES, makeLoad, type Archetype } from '../src/utils/solar/load.ts'
import { PLACES } from '../src/utils/solar/locations.ts'
import { hourlyOptimiser, METHODS, SIZE_WITH, valueOf, type Choice, type MethodId, type SizingInput } from '../src/utils/solar/methods.ts'
import { rng } from '../src/utils/solar/random.ts'
import { textSha256 } from './hash.ts'
import { mean, median, meanDiff, pairedBootstrap, ratioOfMeans } from './stats.ts'

const DESIGN_START = Date.UTC(2015, 0, 1)
const EVAL_START = Date.UTC(2020, 0, 1)
const TIMED_REPEATS = 5

const dataDir = new URL('./data/pv/', import.meta.url)
const meta = JSON.parse(readFileSync(new URL('meta.json', dataDir), 'utf8')) as {
  places: Record<string, { hours: number; designHours: number; first: string; last: string }>
}

function readPv(id: string) {
  const buf = readFileSync(new URL(`${id}.bin`, dataDir))
  const all = new Uint16Array(buf.buffer, buf.byteOffset, buf.byteLength / 2)
  const m = meta.places[id]
  if (all.length !== m.hours || !m.first.startsWith('20150101') || !m.last.startsWith('20231231')) throw new Error(`bad data for ${id}`)
  return { design: all.subarray(0, m.designHours), evaluation: all.subarray(m.designHours) }
}

interface Scenario {
  index: number
  place: string
  supplier: 'premier' | 'nord'
  archetype: Archetype
  annualKwh: number
}

const scenarios: Scenario[] = []
PLACES.forEach((place, p) => {
  ARCHETYPES.forEach((archetype, a) => {
    const index = p * ARCHETYPES.length + a
    const [lo, hi] = ANNUAL_RANGE[archetype]
    const annualKwh = Math.round(lo + (hi - lo) * rng(2026 + index)())
    scenarios.push({ index, place: place.id, supplier: place.supplier, archetype, annualKwh })
  })
})

function inputs(s: Scenario, econ: Econ) {
  const pv = readPv(s.place)
  const tariff = econ.tariff[s.supplier]
  const design: SizingInput = { pv: pv.design, load: makeLoad(s.archetype, s.annualKwh, DESIGN_START, pv.design.length, 1000 + s.index), startUtcMs: DESIGN_START, tariff, econ }
  const evaluation: SizingInput = { pv: pv.evaluation, load: makeLoad(s.archetype, s.annualKwh, EVAL_START, pv.evaluation.length, 5000 + s.index), startUtcMs: EVAL_START, tariff, econ }
  return { design, evaluation }
}

const timeIt = (f: () => void) => {
  f() // warm-up
  const ms: number[] = []
  for (let r = 0; r < TIMED_REPEATS; r++) {
    const t0 = performance.now()
    f()
    ms.push(performance.now() - t0)
  }
  return median(ms)
}

interface Row extends Scenario {
  choice: Record<MethodId | 'oracle', Choice>
  npv: Record<MethodId | 'oracle', number>
  savings: Record<MethodId | 'oracle', number>
  selfShare: Record<MethodId | 'oracle', number>
  payback: Record<MethodId | 'oracle', number | null>
  ms: Record<MethodId, number>
}

function runAll(econ: Econ, timed: boolean): Row[] {
  return scenarios.map((s) => {
    const { design, evaluation } = inputs(s, econ)
    const row = { ...s, choice: {}, npv: {}, savings: {}, selfShare: {}, payback: {}, ms: {} } as Row
    for (const m of METHODS) {
      const choice = SIZE_WITH[m](design)
      row.choice[m] = choice
      if (timed) row.ms[m] = timeIt(() => SIZE_WITH[m](design))
    }
    row.choice.oracle = hourlyOptimiser(evaluation)
    for (const k of [...METHODS, 'oracle'] as const) {
      const v = valueOf(row.choice[k], evaluation)
      row.npv[k] = v.npv
      row.savings[k] = v.savings
      row.selfShare[k] = v.selfShare
      row.payback[k] = paybackYears(row.choice[k].kwp, row.choice[k].batteryKwh, v.savings, econ)
    }
    if (timed) process.stdout.write(`\r${s.index + 1}/${scenarios.length} scenarios`)
    return row
  })
}

const econ = defaultEcon()
const startedAt = new Date().toISOString()
const rows = runAll(econ, true)
console.log()

const col = (k: MethodId | 'oracle') => rows.map((r) => r.npv[k])
const A = col('rule')
const B = col('monthly')
const C = col('hourly')
const O = col('oracle')

const dCA = pairedBootstrap(C, A, meanDiff)
const dCB = pairedBootstrap(C, B, meanDiff)
const rCO = pairedBootstrap(C, O, ratioOfMeans)
const gainCA = dCA.value / Math.abs(mean(A))
const gainCB = dCB.value / Math.abs(mean(B))

/** 2×2 matrix of "buy a battery" decisions: rows = method, columns = hindsight oracle. */
function confusion(k: MethodId) {
  const m = { tp: 0, fp: 0, fn: 0, tn: 0 }
  for (const r of rows) {
    const said = r.choice[k].batteryKwh > 0
    const truth = r.choice.oracle.batteryKwh > 0
    if (said && truth) m.tp++
    else if (said && !truth) m.fp++
    else if (!said && truth) m.fn++
    else m.tn++
  }
  return { ...m, accuracy: (m.tp + m.tn) / rows.length }
}
const conf = Object.fromEntries(METHODS.map((m) => [m, confusion(m)])) as Record<MethodId, ReturnType<typeof confusion>>
const latency = Object.fromEntries(
  METHODS.map((m) => {
    const ms = rows.map((r) => r.ms[m])
    return [m, { median: median(ms), mean: mean(ms), max: Math.max(...ms) }]
  }),
) as Record<MethodId, { median: number; mean: number; max: number }>

const verdict = (all: boolean, direction: boolean) => (all ? 'supported' : direction ? 'partially supported' : 'not supported')
const hypotheses = {
  H1: { text: 'C beats A by ≥ 10 % of |mean NPV(A)|, CI of the difference above 0', diffLei: dCA, gain: gainCA, verdict: verdict(dCA.low > 0 && gainCA >= 0.1, dCA.value > 0) },
  H2: { text: 'C beats B by ≥ 5 % of |mean NPV(B)|, CI of the difference above 0', diffLei: dCB, gain: gainCB, verdict: verdict(dCB.low > 0 && gainCB >= 0.05, dCB.value > 0) },
  H3: { text: 'C keeps ≥ 95 % of the hindsight optimum', ratio: rCO, verdict: verdict(rCO.value >= 0.95, rCO.value >= 0.9) },
  H4: { text: "C's battery decision matches the oracle in ≥ 90 % of scenarios", accuracy: conf.hourly.accuracy, verdict: verdict(conf.hourly.accuracy >= 0.9, conf.hourly.accuracy >= 0.5) },
  H5: { text: 'C median run time < 250 ms per household', medianMs: latency.hourly.median, verdict: verdict(latency.hourly.median < 250, latency.hourly.median < 500) },
}

// Exploratory sensitivity (not hypotheses): rerun decisions and values with changed inputs.
function sensitivity(label: string, change: Partial<Econ>) {
  const e = { ...defaultEcon(), ...change }
  const r = runAll(e, false)
  const m = (k: MethodId | 'oracle') => mean(r.map((x) => x.npv[k]))
  return {
    label,
    change,
    meanNpv: { rule: m('rule'), monthly: m('monthly'), hourly: m('hourly'), oracle: m('oracle') },
    batteryShare: mean(r.map((x) => (x.choice.hourly.batteryKwh > 0 ? 1 : 0))),
    meanKwp: { rule: mean(r.map((x) => x.choice.rule.kwp)), monthly: mean(r.map((x) => x.choice.monthly.kwp)), hourly: mean(r.map((x) => x.choice.hourly.kwp)) },
  }
}
const exploratory = [
  sensitivity('export credit 2.30 lei/kWh (lowest 2026 month)', { exportCredit: 2.3 }),
  sensitivity('export credit 4.11 lei/kWh (highest 2026 month)', { exportCredit: 4.11 }),
  sensitivity('battery 150 €/kWh', { batteryEurPerKwh: 150 }),
]

const summarise = (k: MethodId | 'oracle') => ({
  meanNpv: mean(col(k)),
  medianNpv: median(col(k)),
  meanKwp: mean(rows.map((r) => r.choice[k].kwp)),
  batteryShare: mean(rows.map((r) => (r.choice[k].batteryKwh > 0 ? 1 : 0))),
  meanSavings: mean(rows.map((r) => r.savings[k])),
  meanSelfShare: mean(rows.filter((r) => r.choice[k].kwp > 0).map((r) => r.selfShare[k])),
  medianPayback: median(rows.map((r) => r.payback[k]).filter((x): x is number => x !== null)),
  noSystem: rows.filter((r) => r.choice[k].kwp === 0).length,
  losers: rows.filter((r) => r.npv[k] < 0).length,
})
const byArchetype = Object.fromEntries(
  ARCHETYPES.map((a) => {
    const rs = rows.filter((r) => r.archetype === a)
    return [a, Object.fromEntries([...METHODS, 'oracle'].map((k) => [k, { meanNpv: mean(rs.map((r) => r.npv[k as MethodId])), meanKwp: mean(rs.map((r) => r.choice[k as MethodId].kwp)) }]))]
  }),
)

const result = {
  createdAt: startedAt,
  finishedAt: new Date().toISOString(),
  preregistrationSha256: textSha256(new URL('./PREREGISTRATION.md', import.meta.url)),
  machine: { cpu: cpus()[0]?.model.trim(), cores: cpus().length, node: process.version, platform: process.platform },
  n: rows.length,
  designYears: [2015, 2019],
  evaluationYears: [2020, 2023],
  econ,
  hypotheses,
  summary: Object.fromEntries([...METHODS, 'oracle'].map((k) => [k, summarise(k as MethodId)])),
  byArchetype,
  confusion: conf,
  latency,
  exploratory,
  rows,
}

mkdirSync(new URL('./results/', import.meta.url), { recursive: true })
writeFileSync(new URL('./results/benchmark.json', import.meta.url), JSON.stringify(result, null, 1) + '\n')
const { rows: _omit, ...summary } = result
void _omit
writeFileSync(
  new URL('./results/benchmark_summary.json', import.meta.url),
  JSON.stringify({ ...summary, points: rows.map((r) => ({ a: r.archetype, k: r.annualKwh, A: Math.round(r.npv.rule), B: Math.round(r.npv.monthly), C: Math.round(r.npv.hourly), O: Math.round(r.npv.oracle), msC: +r.ms.hourly.toFixed(2), msB: +r.ms.monthly.toFixed(3), msA: +r.ms.rule.toFixed(3) })) }, null, 1) + '\n',
)
for (const [h, v] of Object.entries(hypotheses)) console.log(h, v.verdict)
console.log('mean NPV lei:', Object.fromEntries(Object.entries(result.summary).map(([k, v]) => [k, Math.round(v.meanNpv)])))
