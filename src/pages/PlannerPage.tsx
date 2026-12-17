import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../constants/routes'
import { Container } from '../components/Container'
import { PageHeader } from '../components/PageHeader'
import { useLanguage } from '../i18n/LanguageContext'
import { capexLei, defaultEcon, paybackYears, type Econ } from '../utils/solar/economics'
import { ANNUAL_RANGE, ARCHETYPES, makeLoad, type Archetype } from '../utils/solar/load'
import { ORIENTATION, type Orientation } from '../utils/solar/orientation'
import { PLACES } from '../utils/solar/locations'
import { monthlyBalance, ruleOfThumb, valueGrid, valueOf, type Choice, type GridPoint, type SizingInput } from '../utils/solar/methods'
import { monthlyTotals } from '../utils/solar/simulate'
import { averageDay, DESIGN_START, loadPv } from '../utils/pvData'
import { fmt, lei } from '../utils/format'
import { fill } from '../utils/text'

const M2_PER_KWP = 5

interface Result {
  grid: GridPoint[]
  best: GridPoint
  rule: Choice & { npv: number }
  monthly: Choice & { npv: number }
  pvMonths: Float64Array
  loadMonths: Float64Array
  day: { summer: { pv: number[]; load: number[] }; winter: { pv: number[]; load: number[] } }
  ms: number
  hours: number
}

function compute(pv: ArrayLike<number>, arch: Archetype, annual: number, tariff: number, econ: Econ, maxKwp: number): Result {
  const t0 = performance.now()
  const load = makeLoad(arch, annual, DESIGN_START, pv.length, 42)
  const input: SizingInput = { pv, load, startUtcMs: DESIGN_START, tariff, econ, maxKwp }
  const grid = valueGrid(input)
  const best = grid.reduce((a, b) => (b.npv > a.npv ? b : a))
  const r = ruleOfThumb(input)
  const m = monthlyBalance(input)
  const years = pv.length / 8766
  const scale = best.kwp / 1000
  const pvMonths = monthlyTotals(pv, DESIGN_START, scale / years)
  const loadMonths = monthlyTotals(load, DESIGN_START, 1 / years)
  const day = (month: number) => ({ pv: averageDay(pv, month, DESIGN_START).map((w) => w * scale), load: averageDay(load, month, DESIGN_START) })
  return {
    grid,
    best,
    rule: { ...r, npv: valueOf(r, input).npv },
    monthly: { ...m, npv: valueOf(m, input).npv },
    pvMonths,
    loadMonths,
    day: { summer: day(6), winter: day(0) },
    ms: performance.now() - t0,
    hours: pv.length,
  }
}

export function PlannerPage() {
  const { t, lang } = useLanguage()
  const p = t.planner
  const [placeId, setPlaceId] = useState('chisinau')
  const [arch, setArch] = useState<Archetype>('family')
  const [annual, setAnnual] = useState(3000)
  const [roof, setRoof] = useState(40)
  const [orient, setOrient] = useState<Orientation>('south')
  const [econ, setEcon] = useState<Econ>(defaultEcon)
  const [pv, setPv] = useState<Uint16Array | null>(null)
  const [error, setError] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [busy, setBusy] = useState(false)

  const place = PLACES.find((x) => x.id === placeId)!
  const tariff = econ.tariff[place.supplier]
  const maxKwp = Math.min(10, Math.floor(roof / M2_PER_KWP / 0.5) * 0.5)

  useEffect(() => {
    let live = true
    setPv(null)
    setError(false)
    loadPv(placeId).then(
      (data) => live && setPv(data),
      () => live && setError(true),
    )
    return () => {
      live = false
    }
  }, [placeId])

  // the author's PVGIS factor scales every hour of sun (timing of the day is not shifted)
  const pvRoof = useMemo(() => (pv && orient !== 'south' ? Float32Array.from(pv, (v) => v * ORIENTATION[orient]) : pv), [pv, orient])

  useEffect(() => {
    if (!pvRoof) return
    setBusy(true)
    const id = window.setTimeout(() => {
      setResult(compute(pvRoof, arch, annual, tariff, econ, maxKwp))
      setBusy(false)
    }, 120)
    return () => window.clearTimeout(id)
  }, [pvRoof, arch, annual, tariff, econ, maxKwp])

  const best = result?.best
  const payback = best ? paybackYears(best.kwp, best.batteryKwh, best.savings, econ) : null
  const setE = (k: keyof Econ, v: number) => setEcon((e) => ({ ...e, [k]: v }))
  const setTariff = (v: number) => setEcon((e) => ({ ...e, tariff: { ...e.tariff, [place.supplier]: v } }))

  return (
    <>
      <PageHeader label={p.label} title={p.title} intro={p.intro} palette="lime" />
      <section className="py-14 sm:py-20">
        <Container className="grid gap-8 lg:grid-cols-[minmax(0,26rem)_1fr]">
          {/* inputs */}
          <form className="card h-fit space-y-7 p-6 lg:sticky lg:top-24" onSubmit={(e) => e.preventDefault()}>
            <p className="text-sm text-ink/70">{p.stepsHint}</p>
            <label className="block">
              <span className="label">
                <Step n={1} /> {p.place}
              </span>
              <select value={placeId} onChange={(e) => setPlaceId(e.target.value)} className="mt-3 w-full rounded-md border border-sand bg-paper px-3 py-2.5">
                {[...PLACES].sort((a, b) => a.name.localeCompare(b.name, 'ro')).map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
              <span className="mt-2 block text-sm text-ink/60">
                {p.supplier}: {p.suppliers[place.supplier]}
              </span>
            </label>

            <fieldset>
              <legend className="label">
                <Step n={2} /> {p.household}
              </legend>
              <div className="mt-3 grid gap-2">
                {ARCHETYPES.map((a) => (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={arch === a}
                    onClick={() => {
                      setArch(a)
                      const [lo, hi] = ANNUAL_RANGE[a]
                      setAnnual(Math.round((lo + hi) / 2 / 100) * 100)
                    }}
                    className={`rounded-md border px-4 py-3 text-left transition-colors ${arch === a ? 'border-night bg-night text-paper' : 'border-sand hover:bg-white'}`}
                  >
                    <span className="block font-medium">{p.archetypes[a].name}</span>
                    <span className={`text-sm ${arch === a ? 'text-paper/70' : 'text-ink/60'}`}>{p.archetypes[a].text}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="block">
              <span className="flex items-baseline justify-between">
                <span className="label">
                  <Step n={3} /> {p.usage}
                </span>
                <span className="num font-medium">
                  {fmt(lang, annual)} {t.common.kwh}
                </span>
              </span>
              <input type="range" min={1000} max={8000} step={100} value={annual} onChange={(e) => setAnnual(+e.target.value)} className="mt-3" />
              <span className="mt-1 block text-sm text-ink/60">{fill(p.usageHint, { bill: fmt(lang, (annual / 12) * tariff) })}</span>
            </label>
            <TypeIn label={p.typeValue} unit={t.common.kwh} value={annual} min={1000} max={8000} onChange={setAnnual} />

            <label className="block">
              <span className="flex items-baseline justify-between">
                <span className="label">
                  <Step n={4} /> {p.roof}
                </span>
                <span className="num font-medium">{roof} m²</span>
              </span>
              <input type="range" min={5} max={80} step={5} value={roof} onChange={(e) => setRoof(+e.target.value)} className="mt-3" />
              <span className="mt-1 block text-sm text-ink/60">{fill(p.roofHint, { kwp: fmt(lang, maxKwp, 1) })}</span>
              <span className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                <span className="text-ink/60">{p.roofPresets}</span>
                {[10, 20, 40, 60].map((m) => (
                  <button key={m} type="button" onClick={() => setRoof(m)} aria-pressed={roof === m} className={`rounded-md border px-3 py-1.5 ${roof === m ? 'border-night bg-night text-paper' : 'border-sand bg-paper hover:bg-white'}`}>
                    {m} m²
                  </button>
                ))}
              </span>
            </label>
            <TypeIn label={p.typeValue} unit="m²" value={roof} min={5} max={80} onChange={setRoof} />

            <label className="block">
              <span className="label">
                <Step n={5} /> {p.orientation}
              </span>
              <select value={orient} onChange={(e) => setOrient(e.target.value as Orientation)} className="mt-3 w-full rounded-md border border-sand bg-paper px-3 py-2.5">
                {(Object.keys(ORIENTATION) as Orientation[]).map((o) => (
                  <option key={o} value={o}>
                    {p.orientations[o]}
                  </option>
                ))}
              </select>
              <span className="mt-2 block text-sm text-ink/60">{fill(p.orientationHint, { pct: fmt(lang, ORIENTATION[orient] * 100, 1) })}</span>
            </label>

            <details className="rounded-md border border-sand p-4">
              <summary className="cursor-pointer font-medium">{p.advanced}</summary>
              <div className="mt-4 space-y-4 text-sm">
                <Num label={p.tariff} value={tariff} step={0.01} onChange={setTariff} />
                <Num label={p.exportCredit} value={econ.exportCredit} step={0.01} onChange={(v) => setE('exportCredit', v)} />
                <Num label={p.pvPrice} value={econ.pvEurPerKwp} step={10} onChange={(v) => setE('pvEurPerKwp', v)} />
                <Num label={p.batteryPrice} value={econ.batteryEurPerKwh} step={10} onChange={(v) => setE('batteryEurPerKwh', v)} />
                <button type="button" className="btn-ghost" onClick={() => setEcon(defaultEcon())}>
                  {p.reset}
                </button>
              </div>
            </details>
          </form>

          {/* results */}
          <div className="min-w-0 space-y-6" aria-live="polite" aria-busy={busy}>
            {error && <p className="card p-6 text-ember">PVGIS data could not be loaded. Please reload the page.</p>}
            {!result && !error && <p className="card p-6 text-ink/60">{t.common.loading}</p>}
            {result && best && (
              <>
                <div className={`rounded-2xl bg-night p-6 text-paper transition-opacity sm:p-8 ${busy ? 'opacity-60' : ''}`}>
                  <p className="label label-dark text-paper/80">{p.resultLabel}</p>
                  {best.kwp === 0 ? (
                    <p className="mt-5 text-3xl">{p.noSystem}</p>
                  ) : (
                    <>
                      <h2 className="mt-4 text-[clamp(2.2rem,5vw,4rem)] leading-none">{fill(p.resultTitle, { kwp: fmt(lang, best.kwp, 1), panels: Math.round(best.kwp * 2) })}</h2>
                      <p className="mt-2 text-xl text-lime">{best.batteryKwh > 0 ? fill(p.withBattery, { kwh: best.batteryKwh }) : p.noBattery}</p>
                      <p className="mt-3 max-w-2xl text-sm text-paper/65">{p.kwpExplain}</p>
                      <dl className="mt-8 grid gap-px overflow-hidden rounded-xl bg-paper/10 sm:grid-cols-3">
                        <Stat k={p.cost} v={`${lei(lang, capexLei(best.kwp, best.batteryKwh, econ))} ${t.common.lei}`} />
                        <Stat k={p.savings} v={`${lei(lang, best.savings)} ${t.common.lei}`} />
                        <Stat k={p.payback} v={payback === null ? p.never : `${fmt(lang, payback, 1)} ${t.common.years}`} />
                        <Stat k={p.value} v={`${lei(lang, best.npv)} ${t.common.lei}`} accent />
                        <Stat k={p.production} v={`${fmt(lang, best.flows.pv)} ${t.common.kwh}`} />
                        <Stat k={p.selfUse} v={`${fmt(lang, (100 * best.flows.self) / Math.max(best.flows.pv, 1e-9))} %`} />
                      </dl>
                    </>
                  )}
                  <p className="mt-5 font-mono text-xs text-paper/50">
                    {busy ? fill(p.calculating, { hours: fmt(lang, result.hours) }) : fill(p.timing, { ms: fmt(lang, result.ms) })}
                  </p>
                </div>

                <div className="card overflow-x-auto p-6">
                  <h3 className="text-xl">{p.compareTitle}</h3>
                  <table className="mt-4 w-full min-w-[28rem] text-left">
                    <thead className="font-mono text-xs uppercase tracking-wide text-ink/55">
                      <tr>
                        {p.compareHead.map((h) => (
                          <th key={h} className="py-2 pr-4 font-normal">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="num">
                      {[
                        [t.solution.methods[0], result.rule],
                        [t.solution.methods[1], result.monthly],
                        [t.solution.methods[2], best],
                      ].map(([m, c], i) => {
                        const meth = m as (typeof t.solution.methods)[number]
                        const ch = c as Choice & { npv: number }
                        return (
                          <tr key={meth.name} className={`border-t border-sand ${i === 2 ? 'font-semibold' : ''}`}>
                            <td className="py-2.5 pr-4">
                              {meth.name} · {meth.title}
                            </td>
                            <td className="py-2.5 pr-4">
                              {fmt(lang, ch.kwp, 1)} {t.common.kwp}
                            </td>
                            <td className="py-2.5 pr-4">{ch.batteryKwh ? `${ch.batteryKwh} ${t.common.kwh}` : t.common.none}</td>
                            <td className="py-2.5 pr-4">
                              {lei(lang, ch.npv)} {t.common.lei}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                  <p className="mt-4 text-sm text-ink/60">{p.compareNote}</p>
                </div>

                <div className="card p-6">
                  <h3 className="text-xl">{p.curveTitle}</h3>
                  <Curve grid={result.grid} rule={result.rule} best={best} />
                  <p className="mt-3 text-sm text-ink/60">{p.curveNote}</p>
                </div>

                <div className="grid gap-6 xl:grid-cols-2">
                  <div className="card p-6">
                    <h3 className="text-xl">{p.monthsTitle}</h3>
                    <Months pv={result.pvMonths} load={result.loadMonths} labels={p.months} legend={p.monthsLegend} />
                  </div>
                  <div className="card p-6">
                    <h3 className="text-xl">{p.dayTitle}</h3>
                    <Day title={p.summer} data={result.day.summer} legend={p.dayLegend} />
                    <Day title={p.winter} data={result.day.winter} legend={p.dayLegend} />
                  </div>
                </div>
                <p className="text-sm text-ink/60">{p.disclaimer}</p>
                <Link to={ROUTES.research} className="btn-lime">
                  {p.researchLink} →
                </Link>
              </>
            )}
          </div>
        </Container>
      </section>
    </>
  )
}

function Step({ n }: { n: number }) {
  return <span className="mr-1.5 inline-grid size-5 place-items-center rounded-full bg-night align-[1px] font-mono text-[0.7rem] text-paper">{n}</span>
}

/** A number box next to a slider: typing is easier than dragging on a phone. Applies the value when it is in range. */
function TypeIn({ label, unit, value, min, max, onChange }: { label: string; unit: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  // null while not editing: the box then simply shows the slider's value
  const [text, setText] = useState<string | null>(null)
  return (
    <label className="-mt-4 flex items-center justify-end gap-2 text-sm text-ink/60">
      {label}
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={text ?? String(value)}
        onFocus={() => setText(String(value))}
        onChange={(e) => {
          setText(e.target.value)
          const v = +e.target.value
          if (v >= min && v <= max) onChange(Math.round(v))
        }}
        onBlur={() => setText(null)}
        className="num w-24 rounded-md border border-sand bg-paper px-2 py-1.5 text-right text-ink"
      />
      <span>{unit}</span>
    </label>
  )
}

function Num({ label, value, step, onChange }: { label: string; value: number; step: number; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center justify-between gap-3">
      <span>{label}</span>
      <input type="number" value={value} step={step} min={0} onChange={(e) => onChange(Math.max(0, +e.target.value))} className="num w-24 rounded-md border border-sand bg-paper px-2 py-1.5 text-right" />
    </label>
  )
}

function Stat({ k, v, accent = false }: { k: string; v: string; accent?: boolean }) {
  return (
    <div className="bg-night p-4">
      <dt className="font-mono text-[0.68rem] uppercase tracking-wide text-paper/55">{k}</dt>
      <dd className={`num mt-1.5 text-2xl ${accent ? 'text-lime' : ''}`}>{v}</dd>
    </div>
  )
}

const BATTERY_COLOURS: Record<number, string> = { 0: '#373735', 5: '#7aa63a', 10: '#d08a2e' }

function Curve({ grid, rule, best }: { grid: GridPoint[]; rule: Choice & { npv: number }; best: GridPoint }) {
  const { t, lang } = useLanguage()
  const W = 640
  const H = 260
  const pad = { l: 64, r: 16, t: 14, b: 34 }
  const maxK = Math.max(...grid.map((g) => g.kwp), 1)
  const ys = grid.map((g) => g.npv)
  const yMin = Math.min(0, ...ys)
  const yMax = Math.max(...ys, 1)
  const x = (k: number) => pad.l + (k / maxK) * (W - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - (v - yMin) / (yMax - yMin)) * (H - pad.t - pad.b)
  const lines = useMemo(() => [0, 5, 10].map((b) => ({ b, pts: grid.filter((g) => g.batteryKwh === b) })), [grid])
  const ticks = [yMin, (yMin + yMax) / 2, yMax]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label={t.planner.curveTitle}>
      <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} stroke="#cec5b0" />
      {ticks.map((v) => (
        <text key={v} x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#373735" opacity="0.6">
          {lei(lang, v)}
        </text>
      ))}
      {Array.from({ length: Math.floor(maxK) + 1 }, (_, k) => k).filter((k) => k % 2 === 0).map((k) => (
        <text key={k} x={x(k)} y={H - 12} textAnchor="middle" fontSize="11" fill="#373735" opacity="0.6">
          {k}
        </text>
      ))}
      <text x={W - pad.r} y={H - 12} textAnchor="end" fontSize="11" fill="#373735" opacity="0.6">
        {t.common.kwp}
      </text>
      {lines.map(({ b, pts }) =>
        pts.length > 1 ? <polyline key={b} fill="none" stroke={BATTERY_COLOURS[b]} strokeWidth="2.2" points={pts.map((g) => `${x(g.kwp)},${y(g.npv)}`).join(' ')} /> : null,
      )}
      {[0, 5, 10].map((b, i) => (
        <g key={b} transform={`translate(${pad.l + 8 + i * 110}, ${pad.t + 6})`}>
          <rect width="14" height="3" y="5" fill={BATTERY_COLOURS[b]} />
          <text x="20" y="11" fontSize="11" fill="#373735">
            {b ? `${b} ${t.common.kwh}` : t.common.none}
          </text>
        </g>
      ))}
      <circle cx={x(rule.kwp)} cy={y(rule.npv)} r="5" fill="#efebe1" stroke="#373735" strokeWidth="2" />
      <circle cx={x(best.kwp)} cy={y(best.npv)} r="7" fill="#d4ff8f" stroke="#20201b" strokeWidth="2" />
    </svg>
  )
}

function Months({ pv, load, labels, legend }: { pv: Float64Array; load: Float64Array; labels: string[]; legend: string[] }) {
  const W = 420
  const H = 200
  const max = Math.max(...pv, ...load, 1)
  const bw = (W - 20) / 12
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H + 24}`} className="mt-4 w-full" role="img" aria-label={legend.join(' / ')}>
        {labels.map((m, i) => {
          const hp = (pv[i] / max) * H
          const hl = (load[i] / max) * H
          const x0 = 10 + i * bw
          return (
            <g key={m}>
              <rect x={x0 + 2} y={H - hp} width={bw / 2 - 3} height={hp} rx="2" fill="#b9ec67" />
              <rect x={x0 + bw / 2} y={H - hl} width={bw / 2 - 3} height={hl} rx="2" fill="#373735" />
              <text x={x0 + bw / 2} y={H + 16} textAnchor="middle" fontSize="11" fill="#373735" opacity="0.7">
                {m}
              </text>
            </g>
          )
        })}
      </svg>
      <Legend items={[['#b9ec67', legend[0]], ['#373735', legend[1]]]} />
    </figure>
  )
}

function Day({ title, data, legend }: { title: string; data: { pv: number[]; load: number[] }; legend: string[] }) {
  const W = 420
  const H = 110
  const max = Math.max(...data.pv, ...data.load, 0.1)
  const pts = (arr: number[]) => arr.map((v, h) => `${10 + (h / 23) * (W - 20)},${H - (v / max) * (H - 8)}`).join(' ')
  return (
    <figure className="mt-4">
      <figcaption className="font-mono text-xs uppercase tracking-wide text-ink/60">{title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H + 18}`} className="w-full" role="img" aria-label={`${title}: ${legend.join(' / ')}`}>
        <polygon points={`10,${H} ${pts(data.pv)} ${W - 10},${H}`} fill="#d4ff8f" opacity="0.7" />
        <polyline points={pts(data.pv)} fill="none" stroke="#7aa63a" strokeWidth="1.5" />
        <polyline points={pts(data.load)} fill="none" stroke="#373735" strokeWidth="2" />
        {[0, 6, 12, 18, 23].map((h) => (
          <text key={h} x={10 + (h / 23) * (W - 20)} y={H + 14} textAnchor="middle" fontSize="10" fill="#373735" opacity="0.6">
            {h}:00
          </text>
        ))}
      </svg>
      <Legend items={[['#b9ec67', legend[0]], ['#373735', legend[1]]]} />
    </figure>
  )
}

function Legend({ items }: { items: [string, string][] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-4 text-sm text-ink/70">
      {items.map(([c, l]) => (
        <span key={l} className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm" style={{ background: c }} />
          {l}
        </span>
      ))}
    </div>
  )
}
