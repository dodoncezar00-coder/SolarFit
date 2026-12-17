import { Container } from '../components/Container'
import { PageHeader } from '../components/PageHeader'
import { Reveal } from '../components/Reveal'
import { useLanguage } from '../i18n/LanguageContext'
import { fmt, lei } from '../utils/format'
import { fill } from '../utils/text'
import exp1 from '../../research/results/benchmark_summary.json'
import exp2 from '../../research/results/benchmark_exp2.json'

type Key = 'rule' | 'monthly' | 'hourly' | 'oracle'
const KEYS: Key[] = ['rule', 'monthly', 'hourly', 'oracle']
const COLOURS: Record<Key, string> = { rule: '#cec5b0', monthly: '#7aa63a', hourly: '#20201b', oracle: '#d08a2e' }

interface Verdict {
  verdict: string
}

const tone = (v: string) => (v === 'supported' ? 'bg-lime text-night' : v === 'partially supported' ? 'bg-sun text-night' : 'bg-ember text-night')
const mark = (v: string) => (v === 'supported' ? '✓' : v === 'partially supported' ? '½' : '✗')

function VerdictList({ texts, verdicts }: { texts: string[]; verdicts: Verdict[] }) {
  const { t } = useLanguage()
  return (
    <ul className="divide-y divide-sand border-y border-sand">
      {texts.map((text, i) => (
        <li key={text} className={`flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between ${verdicts[i].verdict === 'supported' ? '' : 'border-l-4 pl-3 ' + (verdicts[i].verdict === 'not supported' ? 'border-ember bg-ember/10' : 'border-sun bg-sun/10')}`}>
          <span>{text}</span>
          <span className={`w-fit flex-none rounded px-2.5 py-1 font-mono text-xs uppercase tracking-wide ${tone(verdicts[i].verdict)}`}>
            {t.research.verdicts[verdicts[i].verdict as keyof typeof t.research.verdicts]}
          </span>
        </li>
      ))}
    </ul>
  )
}

export function ResearchPage() {
  const { t, lang } = useLanguage()
  const r = t.research
  const h1 = exp1.hypotheses
  const h2 = exp2.hypotheses
  const all = Object.entries({ ...h1, ...h2 } as Record<string, Verdict>)
    .map(([id, h]) => [id, h.verdict] as const)
    .sort((a, b) => +a[0].slice(1) - +b[0].slice(1))
  const s1 = exp1.summary as Record<Key, { meanNpv: number; meanKwp: number; batteryShare: number; medianPayback: number; losers: number }>
  const s2 = exp2.summary as Record<Key, { meanNpv: number; meanKwp: number; batteryShare: number; medianPayback: number; losers: number }>
  const pct = (x: number) => `${fmt(lang, x * 100, x < 0.1 ? 1 : 0)} %`
  const ci = (v: { value: number; low: number; high: number }) => `${lei(lang, v.value)} [${lei(lang, v.low)} … ${lei(lang, v.high)}]`

  const resultsTable = (s: typeof s1) => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left">
        <thead className="font-mono text-xs uppercase tracking-wide text-ink/55">
          <tr>
            {r.resultsHead.map((x) => (
              <th key={x} className="py-2 pr-4 font-normal">
                {x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="num">
          {KEYS.map((k) => (
            <tr key={k} className={`border-t border-sand ${k === 'hourly' ? 'font-semibold' : ''} ${k === 'oracle' ? 'text-ink/60' : ''}`}>
              <td className="py-2.5 pr-4">{r.methodNames[k]}</td>
              <td className="py-2.5 pr-4">
                {lei(lang, s[k].meanNpv)} {t.common.lei}
              </td>
              <td className="py-2.5 pr-4">
                {fmt(lang, s[k].meanKwp, 1)} {t.common.kwp}
              </td>
              <td className="py-2.5 pr-4">{pct(s[k].batteryShare)}</td>
              <td className="py-2.5 pr-4">
                {fmt(lang, s[k].medianPayback, 1)} {t.common.years}
              </td>
              <td className="py-2.5 pr-4">{s[k].losers}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  return (
    <>
      <PageHeader label={r.label} title={r.title} intro={r.intro} palette="sky">
        <p className="mt-6 font-mono text-xs uppercase tracking-wide text-paper/60">{fill(r.n, { n: exp1.n, places: 40 })}</p>
      </PageHeader>

      <section className="py-16">
        <Container className="space-y-20">
          {/* verdicts at a glance */}
          <Reveal>
            <p className="label">{r.glanceTitle}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {all.map(([id, v]) => (
                <li key={id} className={`num rounded-md px-3 py-2 font-mono text-sm ${tone(v)} ${v === 'supported' ? 'opacity-70' : 'font-bold ring-2 ring-night'}`}>
                  {id} {mark(v)} {v === 'supported' ? '' : r.verdicts[v as keyof typeof r.verdicts]}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-ink/65">{r.glanceNote}</p>
          </Reveal>

          {/* findings */}
          <Reveal className="rounded-2xl bg-night p-7 text-paper sm:p-10">
            <p className="label label-dark text-paper/80">{r.findingsTitle}</p>
            <ol className="mt-6 grid gap-6 lg:grid-cols-2">
              {r.findings.map((f, i) => (
                <li key={f} className="flex gap-4">
                  <span className="font-mono text-lime">0{i + 1}</span>
                  <span className="text-paper/90">{f}</span>
                </li>
              ))}
            </ol>
          </Reveal>

          {/* experiment 1 */}
          <Reveal>
            <p className="label">{r.exp1Title}</p>
            <h2 className="mt-4 text-3xl">{r.hypothesesTitle}</h2>
            <div className="mt-6">
              <VerdictList texts={r.hypotheses} verdicts={[h1.H1, h1.H2, h1.H3, h1.H4, h1.H5]} />
            </div>
            <p className="mt-3 text-sm text-ink/60">{r.trivialNote}</p>
            <h3 className="mt-12 text-2xl">{r.resultsTitle}</h3>
            <div className="mt-4">{resultsTable(s1)}</div>
            <dl className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="card p-5">
                <dt className="font-mono text-xs uppercase text-ink/55">{r.diffCA}</dt>
                <dd className="num mt-2 text-lg">{ci(h1.H1.diffLei)}</dd>
              </div>
              <div className="card p-5">
                <dt className="font-mono text-xs uppercase text-ink/55">{r.diffCB}</dt>
                <dd className="num mt-2 text-lg">{ci(h1.H2.diffLei)}</dd>
              </div>
              <div className="card p-5">
                <dt className="font-mono text-xs uppercase text-ink/55">{r.ratioCO}</dt>
                <dd className="num mt-2 text-lg">{fmt(lang, h1.H3.ratio.value, 3)}</dd>
              </div>
            </dl>
            <p className="mt-2 text-sm text-ink/55">{r.diffTitle}</p>
          </Reveal>

          <Reveal className="grid gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <h3 className="text-xl">{r.scatterTitle}</h3>
              <Scatter points={exp1.points.map((p) => [p.A, p.C])} />
              <p className="mt-2 text-sm text-ink/60">{r.scatterNote}</p>
            </div>
            <div className="card p-6">
              <h3 className="text-xl">{r.latencyTitle}</h3>
              <Latency data={exp1.latency as Record<'rule' | 'monthly' | 'hourly', { median: number }>} />
              <p className="mt-2 text-sm text-ink/60">{fill(r.latencyNote, { cpu: exp1.machine.cpu ?? '' })}</p>
            </div>
          </Reveal>

          {/* experiment 2 */}
          <Reveal>
            <p className="label">{r.exp2Title}</p>
            <p className="mt-4 max-w-3xl text-ink/75">{r.exp2Intro}</p>
            <div className="mt-6">
              <VerdictList texts={r.exp2Hypotheses} verdicts={[h2.H6, h2.H7, h2.H8, h2.H9]} />
            </div>
            <h3 className="mt-12 text-2xl">{r.resultsTitle}</h3>
            <div className="mt-4">{resultsTable(s2)}</div>
            <dl className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="card p-5">
                <dt className="font-mono text-xs uppercase text-ink/55">{r.diffCB}</dt>
                <dd className="num mt-2 text-lg">{ci(h2.H6.diffLei)}</dd>
              </div>
              <div className="card p-5">
                <dt className="font-mono text-xs uppercase text-ink/55">{r.diffCA}</dt>
                <dd className="num mt-2 text-lg">{ci(h2.H7.diffLei)}</dd>
              </div>
              <div className="card p-5">
                <dt className="font-mono text-xs uppercase text-ink/55">{r.ratioCO}</dt>
                <dd className="num mt-2 text-lg">
                  {fmt(lang, h2.H8.ratio.value, 3)} [{fmt(lang, h2.H8.ratio.low, 3)} … {fmt(lang, h2.H8.ratio.high, 3)}]
                </dd>
              </div>
            </dl>
          </Reveal>

          <Reveal className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <div className="card p-6">
              <h3 className="text-xl">{r.confusionTitle}</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {(['rule', 'monthly', 'hourly'] as const).map((k) => {
                  const c = exp2.confusion[k]
                  return (
                    <div key={k}>
                      <p className="text-sm font-medium">{r.methodNames[k]}</p>
                      <table className="num mt-2 w-full text-center text-sm">
                        <thead>
                          <tr className="text-[0.65rem] text-ink/55">
                            {r.confusionHead.map((x, i) => (
                              <th key={i} className="p-1 font-normal">
                                {x}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {[
                            [c.tp, c.fp],
                            [c.fn, c.tn],
                          ].map((row, i) => (
                            <tr key={i}>
                              <th className="p-1 text-left text-[0.65rem] font-normal text-ink/55">{r.confusionRows[i]}</th>
                              {row.map((v, j) => (
                                <td key={j} className={`rounded p-2 ${i === j ? 'bg-lime/70' : v > 0 ? 'bg-ember/40' : 'bg-paper-2'}`}>
                                  {v}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <p className="mt-1 text-xs text-ink/60">
                        {r.accuracy} {pct(c.accuracy)}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="card p-6">
              <h3 className="text-xl">{r.archetypeTitle}</h3>
              <table className="num mt-4 w-full text-left text-sm">
                <thead className="font-mono text-[0.65rem] uppercase text-ink/55">
                  <tr>
                    <th className="py-1 font-normal" />
                    {(['rule', 'monthly', 'hourly'] as const).map((k) => (
                      <th key={k} className="py-1 font-normal">
                        {r.methodNames[k].split(' · ')[0]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(['family', 'homeDay', 'electric'] as const).map((a) => (
                    <tr key={a} className="border-t border-sand">
                      <td className="py-2 pr-2">{t.planner.archetypes[a].name}</td>
                      {(['rule', 'monthly', 'hourly'] as const).map((k) => (
                        <td key={k} className="py-2 pr-2">
                          {lei(lang, exp2.byArchetype[a][k].meanNpv)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>

          <Reveal className="card p-6">
            <h3 className="text-xl">{r.sweepTitle}</h3>
            <Sweep />
            <p className="mt-2 max-w-3xl text-sm text-ink/60">{r.sweepNote}</p>
          </Reveal>

          {/* economics */}
          <Reveal>
            <p className="label">{r.economicsTitle}</p>
            <p className="mt-4 max-w-3xl text-lg text-ink/80">{r.economicsIntro}</p>
            <dl className="mt-6 divide-y divide-sand border-y border-sand">
              {r.economicsRows.map(([k, v]) => (
                <div key={k} className="grid gap-2 py-4 sm:grid-cols-[1fr_1fr]">
                  <dt className="text-ink/75">{k}</dt>
                  <dd className="num font-medium">
                    {fill(v, {
                      ca: lei(lang, h1.H1.diffLei.value),
                      cb: `${lei(lang, h1.H2.diffLei.value)} (2026) · ${lei(lang, h2.H6.diffLei.value)} (1,19)`,
                      pct: fmt(lang, h1.H1.gain * 100),
                      k: fmt(lang, h1.H1.diffLei.value / 1000, 0),
                    })}
                  </dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-12 text-2xl">{r.compareTitle}</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[36rem] text-left">
                <thead className="font-mono text-xs uppercase tracking-wide text-ink/55">
                  <tr>
                    {r.compareHead.map((x) => (
                      <th key={x} className="py-2 pr-4 font-normal">
                        {x}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {r.compareRows.map((row, i) => (
                    <tr key={row[0]} className={`border-t border-sand ${i === 0 ? 'font-semibold' : ''}`}>
                      {row.map((c) => (
                        <td key={c} className="py-2.5 pr-4">
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-ink/60">{r.compareNote}</p>
          </Reveal>

          <Reveal>
            <h3 className="text-2xl">{r.sensitivityTitle}</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="num w-full min-w-[36rem] text-left">
                <thead className="font-mono text-xs uppercase tracking-wide text-ink/55">
                  <tr>
                    {r.sensitivityHead.map((x) => (
                      <th key={x} className="py-2 pr-4 font-normal">
                        {x}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {exp1.exploratory.map((e) => (
                    <tr key={e.label} className="border-t border-sand">
                      <td className="py-2.5 pr-4">{e.label}</td>
                      <td className="py-2.5 pr-4">{lei(lang, e.meanNpv.rule)}</td>
                      <td className="py-2.5 pr-4">{lei(lang, e.meanNpv.monthly)}</td>
                      <td className="py-2.5 pr-4">{lei(lang, e.meanNpv.hourly)}</td>
                      <td className="py-2.5 pr-4">{pct(e.batteryShare)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>

          <Reveal className="grid gap-10 lg:grid-cols-2">
            <div>
              <h3 className="text-2xl">{r.limitsTitle}</h3>
              <ul className="mt-4 space-y-2 text-ink/80">
                {r.limits.map((l) => (
                  <li key={l} className="flex gap-3">
                    <span className="mt-2 h-2 w-2 flex-none bg-ember" aria-hidden />
                    {l}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-2xl">{r.filesTitle}</h3>
              <p className="mt-4 font-mono text-sm text-ink/75">{r.files}</p>
              <p className="mt-4 break-all font-mono text-xs text-ink/55">
                {r.sha} ({r.exp} 2): {exp2.preregistrationSha256}
              </p>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  )
}

function Scatter({ points }: { points: [number, number][] }) {
  const { lang } = useLanguage()
  const W = 420
  const H = 300
  const pad = 46
  const max = Math.max(...points.flat()) * 1.05
  const s = (v: number) => (v / max) * (W - pad - 10)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label="scatter">
      <line x1={pad} y1={H - pad} x2={pad + s(max)} y2={H - pad - s(max) * ((H - pad - 10) / (W - pad - 10))} stroke="#cec5b0" strokeDasharray="4 4" />
      {points.map(([a, c], i) => (
        <circle key={i} cx={pad + s(a)} cy={H - pad - s(c) * ((H - pad - 10) / (W - pad - 10))} r="3.2" fill="#20201b" opacity="0.65" />
      ))}
      <line x1={pad} y1={H - pad} x2={W - 10} y2={H - pad} stroke="#373735" />
      <line x1={pad} y1={10} x2={pad} y2={H - pad} stroke="#373735" />
      <text x={W - 10} y={H - pad + 28} textAnchor="end" fontSize="11" fill="#373735">
        A · {lei(lang, max)}
      </text>
      <text x={pad - 6} y={16} textAnchor="end" fontSize="11" fill="#373735">
        C
      </text>
    </svg>
  )
}

function Latency({ data }: { data: Record<'rule' | 'monthly' | 'hourly', { median: number }> }) {
  const { t, lang } = useLanguage()
  const keys = ['rule', 'monthly', 'hourly'] as const
  const max = Math.max(...keys.map((k) => data[k].median))
  return (
    <div className="mt-6 space-y-4">
      {keys.map((k) => (
        <div key={k}>
          <div className="flex justify-between text-sm">
            <span>{t.research.methodNames[k]}</span>
            <span className="num font-mono">{fmt(lang, data[k].median, data[k].median < 1 ? 2 : 1)} ms</span>
          </div>
          <div className="mt-1 h-3 rounded bg-paper-2">
            <div className="h-3 rounded" style={{ width: `${Math.max(1, (100 * data[k].median) / max)}%`, background: COLOURS[k] }} />
          </div>
        </div>
      ))}
      <div className="flex justify-between font-mono text-xs text-ink/50">
        <span>0</span>
        <span>250 ms (H5)</span>
      </div>
    </div>
  )
}

function Sweep() {
  const { t, lang } = useLanguage()
  const W = 760
  const H = 300
  const pad = { l: 70, r: 20, t: 16, b: 40 }
  const sw = exp2.sweep
  const xs = sw.map((s) => s.exportCredit)
  const maxY = Math.max(...sw.map((s) => s.meanNpv.oracle))
  const x = (v: number) => pad.l + ((v - xs[0]) / (xs[xs.length - 1] - xs[0])) * (W - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - v / maxY) * (H - pad.t - pad.b)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label={t.research.sweepTitle}>
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1={pad.l} x2={W - pad.r} y1={y(maxY * f)} y2={y(maxY * f)} stroke="#e6e0d2" />
          <text x={pad.l - 8} y={y(maxY * f) + 4} textAnchor="end" fontSize="11" fill="#373735" opacity="0.6">
            {lei(lang, maxY * f)}
          </text>
        </g>
      ))}
      {xs.map((v) => (
        <text key={v} x={x(v)} y={H - 18} textAnchor="middle" fontSize="11" fill="#373735" opacity="0.7">
          {fmt(lang, v, 2)}
        </text>
      ))}
      <text x={W - pad.r} y={H - 2} textAnchor="end" fontSize="11" fill="#373735" opacity="0.7">
        {t.research.credit}
      </text>
      {[2.87, 1.19].map((v) => (
        <line key={v} x1={x(v)} x2={x(v)} y1={pad.t} y2={H - pad.b} stroke="#d08a2e" strokeDasharray="3 4" />
      ))}
      {(['rule', 'monthly', 'hourly'] as const).map((k) => (
        <polyline key={k} fill="none" stroke={COLOURS[k]} strokeWidth={k === 'hourly' ? 3 : 2.2} strokeDasharray={k === 'monthly' ? '6 4' : undefined} points={sw.map((s) => `${x(s.exportCredit)},${y(s.meanNpv[k])}`).join(' ')} />
      ))}
      {(['rule', 'monthly', 'hourly'] as const).map((k, i) => (
        <g key={k} transform={`translate(${pad.l + 12}, ${pad.t + 8 + i * 18})`}>
          <rect width="16" height="3" y="5" fill={COLOURS[k]} />
          <text x="22" y="11" fontSize="12" fill="#373735">
            {t.research.methodNames[k]}
          </text>
        </g>
      ))}
    </svg>
  )
}
