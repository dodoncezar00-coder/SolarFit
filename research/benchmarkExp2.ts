// Experiment 2 (Amendment 1 in research/PREREGISTRATION.md): same 120 homes, export credit 1.19 lei/kWh,
// plus an exploratory sweep of the export credit. benchmark.ts (experiment 1) is left exactly as it ran.
// Run:  npm run benchmark:exp2   → research/results/benchmark_exp2.json
import { readFileSync, writeFileSync } from 'node:fs'
import { cpus } from 'node:os'
import { defaultEcon, paybackYears, type Econ } from '../src/utils/solar/economics.ts'
import { ANNUAL_RANGE, ARCHETYPES, makeLoad, type Archetype } from '../src/utils/solar/load.ts'
import { PLACES } from '../src/utils/solar/locations.ts'
import { hourlyOptimiser, METHODS, SIZE_WITH, valueOf, type Choice, type MethodId, type SizingInput } from '../src/utils/solar/methods.ts'
import { rng } from '../src/utils/solar/random.ts'
import { textSha256 } from './hash.ts'
import { mean, median, meanDiff, pairedBootstrap, ratioOfMeans } from './stats.ts'

const DESIGN_START = Date.UTC(2015, 0, 1)
const EVAL_START = Date.UTC(2020, 0, 1)
const EXPORT_CREDIT = 1.19

const dataDir = new URL('./data/pv/', import.meta.url)
const meta = JSON.parse(readFileSync(new URL('meta.json', dataDir), 'utf8')) as { places: Record<string, { hours: number; designHours: number }> }
const pvCache = new Map<string, { design: Uint16Array; evaluation: Uint16Array }>()
function readPv(id: string) {
  let pv = pvCache.get(id)
  if (!pv) {
    const buf = readFileSync(new URL(`${id}.bin`, dataDir))
    const all = new Uint16Array(buf.buffer, buf.byteOffset, buf.byteLength / 2)
    pv = { design: all.subarray(0, meta.places[id].designHours), evaluation: all.subarray(meta.places[id].designHours) }
    pvCache.set(id, pv)
  }
  return pv
}

// Same scenarios and seeds as experiment 1.
interface Scenario {
  index: number
  place: string
  supplier: 'premier' | 'nord'
  archetype: Archetype
  annualKwh: number
}
const scenarios: Scenario[] = []
PLACES.forEach((place, p) =>
  ARCHETYPES.forEach((archetype, a) => {
    const index = p * ARCHETYPES.length + a
    const [lo, hi] = ANNUAL_RANGE[archetype]
    scenarios.push({ index, place: place.id, supplier: place.supplier, archetype, annualKwh: Math.round(lo + (hi - lo) * rng(2026 + index)()) })
  }),
)
const loads = scenarios.map((s) => {
  const pv = readPv(s.place)
  return {
    design: makeLoad(s.archetype, s.annualKwh, DESIGN_START, pv.design.length, 1000 + s.index),
    evaluation: makeLoad(s.archetype, s.annualKwh, EVAL_START, pv.evaluation.length, 5000 + s.index),
  }
})

type Key = MethodId | 'oracle'
interface Row extends Scenario {
  choice: Record<Key, Choice>
  npv: Record<Key, number>
  payback: Record<Key, number | null>
  selfShare: Record<Key, number>
}

function runAll(econ: Econ): Row[] {
  return scenarios.map((s, i) => {
    const pv = readPv(s.place)
    const tariff = econ.tariff[s.supplier]
    const design: SizingInput = { pv: pv.design, load: loads[i].design, startUtcMs: DESIGN_START, tariff, econ }
    const evaluation: SizingInput = { pv: pv.evaluation, load: loads[i].evaluation, startUtcMs: EVAL_START, tariff, econ }
    const row = { ...s, choice: {}, npv: {}, payback: {}, selfShare: {} } as Row
    for (const m of METHODS) row.choice[m] = SIZE_WITH[m](design)
    row.choice.oracle = hourlyOptimiser(evaluation)
    for (const k of [...METHODS, 'oracle'] as const) {
      const v = valueOf(row.choice[k], evaluation)
      row.npv[k] = v.npv
      row.selfShare[k] = v.selfShare
      row.payback[k] = paybackYears(row.choice[k].kwp, row.choice[k].batteryKwh, v.savings, econ)
    }
    return row
  })
}

const econ = { ...defaultEcon(), exportCredit: EXPORT_CREDIT }
const startedAt = new Date().toISOString()
const rows = runAll(econ)
const col = (k: Key) => rows.map((r) => r.npv[k])
const [A, B, C, O] = [col('rule'), col('monthly'), col('hourly'), col('oracle')]
const dCB = pairedBootstrap(C, B, meanDiff)
const dCA = pairedBootstrap(C, A, meanDiff)
const rCO = pairedBootstrap(C, O, ratioOfMeans)
const gainCB = dCB.value / Math.abs(mean(B))
const gainCA = dCA.value / Math.abs(mean(A))

function confusion(k: MethodId) {
  const m = { tp: 0, fp: 0, fn: 0, tn: 0 }
  for (const r of rows) {
    const said = r.choice[k].batteryKwh > 0
    const truth = r.choice.oracle.batteryKwh > 0
    if (said && truth) m.tp++
    else if (said) m.fp++
    else if (truth) m.fn++
    else m.tn++
  }
  return { ...m, accuracy: (m.tp + m.tn) / rows.length }
}
const conf = Object.fromEntries(METHODS.map((m) => [m, confusion(m)])) as Record<MethodId, ReturnType<typeof confusion>>
const verdict = (all: boolean, direction: boolean) => (all ? 'supported' : direction ? 'partially supported' : 'not supported')
const hypotheses = {
  H6: { text: 'C beats B by ≥ 5 % of |mean NPV(B)|, CI of the difference above 0', diffLei: dCB, gain: gainCB, verdict: verdict(dCB.low > 0 && gainCB >= 0.05, dCB.value > 0) },
  H7: { text: 'C beats A by ≥ 10 % of |mean NPV(A)|, CI of the difference above 0', diffLei: dCA, gain: gainCA, verdict: verdict(dCA.low > 0 && gainCA >= 0.1, dCA.value > 0) },
  H8: { text: 'C keeps ≥ 95 % of the hindsight optimum', ratio: rCO, verdict: verdict(rCO.value >= 0.95, rCO.value >= 0.9) },
  H9: { text: "C's battery decision matches the oracle in ≥ 90 % of homes", accuracy: conf.hourly.accuracy, verdict: verdict(conf.hourly.accuracy >= 0.9, conf.hourly.accuracy >= 0.5) },
}

const summarise = (k: Key) => ({
  meanNpv: mean(col(k)),
  medianNpv: median(col(k)),
  meanKwp: mean(rows.map((r) => r.choice[k].kwp)),
  batteryShare: mean(rows.map((r) => (r.choice[k].batteryKwh > 0 ? 1 : 0))),
  meanSelfShare: mean(rows.filter((r) => r.choice[k].kwp > 0).map((r) => r.selfShare[k])),
  medianPayback: median(rows.map((r) => r.payback[k]).filter((x): x is number => x !== null)),
  noSystem: rows.filter((r) => r.choice[k].kwp === 0).length,
  losers: rows.filter((r) => r.npv[k] < 0).length,
})
const byArchetype = Object.fromEntries(
  ARCHETYPES.map((a) => {
    const rs = rows.filter((r) => r.archetype === a)
    return [a, Object.fromEntries((['rule', 'monthly', 'hourly', 'oracle'] as Key[]).map((k) => [k, { meanNpv: mean(rs.map((r) => r.npv[k])), meanKwp: mean(rs.map((r) => r.choice[k].kwp)), batteryShare: mean(rs.map((r) => (r.choice[k].batteryKwh > 0 ? 1 : 0))) }]))]
  }),
)

const sweep = []
for (let credit = 0.75; credit <= 3.0001; credit += 0.25) {
  const r = runAll({ ...defaultEcon(), exportCredit: +credit.toFixed(2) })
  const m = (k: Key) => mean(r.map((x) => x.npv[k]))
  sweep.push({
    exportCredit: +credit.toFixed(2),
    meanNpv: { rule: m('rule'), monthly: m('monthly'), hourly: m('hourly'), oracle: m('oracle') },
    meanKwp: { rule: mean(r.map((x) => x.choice.rule.kwp)), monthly: mean(r.map((x) => x.choice.monthly.kwp)), hourly: mean(r.map((x) => x.choice.hourly.kwp)) },
    batteryShare: mean(r.map((x) => (x.choice.hourly.batteryKwh > 0 ? 1 : 0))),
  })
  process.stdout.write(`\rsweep ${credit.toFixed(2)}`)
}
console.log()

const result = {
  experiment: 2,
  createdAt: startedAt,
  finishedAt: new Date().toISOString(),
  preregistrationSha256: textSha256(new URL('./PREREGISTRATION.md', import.meta.url)),
  machine: { cpu: cpus()[0]?.model.trim(), cores: cpus().length, node: process.version, platform: process.platform },
  n: rows.length,
  econ,
  hypotheses,
  summary: Object.fromEntries((['rule', 'monthly', 'hourly', 'oracle'] as Key[]).map((k) => [k, summarise(k)])),
  byArchetype,
  confusion: conf,
  sweep,
  points: rows.map((r) => ({ a: r.archetype, k: r.annualKwh, A: Math.round(r.npv.rule), B: Math.round(r.npv.monthly), C: Math.round(r.npv.hourly), O: Math.round(r.npv.oracle), kB: r.choice.monthly.kwp, kC: r.choice.hourly.kwp, bC: r.choice.hourly.batteryKwh, bO: r.choice.oracle.batteryKwh })),
  rows,
}
writeFileSync(new URL('./results/benchmark_exp2.json', import.meta.url), JSON.stringify(result, null, 1) + '\n')
for (const [h, v] of Object.entries(hypotheses)) console.log(h, v.verdict)
console.log('mean NPV lei:', Object.fromEntries(Object.entries(result.summary).map(([k, v]) => [k, Math.round(v.meanNpv)])))
