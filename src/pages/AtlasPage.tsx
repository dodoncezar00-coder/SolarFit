import { useEffect, useMemo, useState } from 'react'
import { Container } from '../components/Container'
import { PageHeader } from '../components/PageHeader'
import { Reveal } from '../components/Reveal'
import { useLanguage } from '../i18n/LanguageContext'
import { PLACES } from '../utils/solar/locations'
import { loadMeta, type PlaceMeta } from '../utils/pvData'
import { fmt } from '../utils/format'
import { fill } from '../utils/text'

/** Colour from dark olive (less sun) to lime and gold (more sun). */
function colour(v: number, lo: number, hi: number) {
  const s = Math.max(0, Math.min(1, (v - lo) / (hi - lo || 1)))
  const stops = [
    [90, 110, 60],
    [185, 236, 103],
    [255, 200, 87],
  ]
  const [a, b, u] = s < 0.5 ? [stops[0], stops[1], s * 2] : [stops[1], stops[2], (s - 0.5) * 2]
  return `rgb(${a.map((c, i) => Math.round(c + (b[i] - c) * u)).join(',')})`
}

export function AtlasPage() {
  const { t, lang } = useLanguage()
  const a = t.atlas
  const [meta, setMeta] = useState<Record<string, PlaceMeta> | null>(null)
  useEffect(() => {
    loadMeta().then(setMeta, () => setMeta({}))
  }, [])

  const rows = useMemo(() => {
    if (!meta) return []
    return PLACES.filter((p) => meta[p.id])
      .map((p) => {
        const ys = Object.values(meta[p.id].kWhPerKwpByYear)
        return { ...p, avg: ys.reduce((s, v) => s + v, 0) / ys.length, min: Math.min(...ys), max: Math.max(...ys) }
      })
      .sort((x, y) => y.avg - x.avg)
  }, [meta])

  const years = useMemo(() => {
    if (!meta || !rows.length) return []
    const ids = rows.map((r) => r.id)
    return Object.keys(meta[ids[0]].kWhPerKwpByYear).map((y) => ({ y, v: ids.reduce((s, id) => s + meta[id].kWhPerKwpByYear[y], 0) / ids.length }))
  }, [meta, rows])

  if (!rows.length)
    return (
      <>
        <PageHeader label={a.label} title={a.title} intro={a.intro} palette="sun" />
        <Container className="py-20 text-ink/60">{t.common.loading}</Container>
      </>
    )

  const lo = rows[rows.length - 1].avg
  const hi = rows[0].avg
  const W = 520
  const H = 560
  const x = (lon: number) => 30 + ((lon - 26.6) / (30.3 - 26.6)) * (W - 60)
  const y = (lat: number) => 20 + ((48.55 - lat) / (48.55 - 45.4)) * (H - 40)
  const yMin = Math.min(...years.map((d) => d.v)) * 0.95
  const yMax = Math.max(...years.map((d) => d.v))

  return (
    <>
      <PageHeader label={a.label} title={a.title} intro={a.intro} palette="sun" />
      <section className="pt-10 sm:pt-14">
        <Container className="grid gap-3 sm:grid-cols-2">
          <p className="rounded-2xl bg-lime p-5 text-night">
            <span className="block font-mono text-xs uppercase tracking-wide text-night/70">☀ 1 / {rows.length}</span>
            <span className="mt-1 block text-2xl">{fill(a.sunniest, { place: rows[0].name })}</span>
            <span className="num text-night/75">
              {fmt(lang, hi)} {a.unit}
            </span>
          </p>
          <p className="card p-5">
            <span className="block font-mono text-xs uppercase tracking-wide text-ink/55">
              {rows.length} / {rows.length}
            </span>
            <span className="mt-1 block text-2xl">{fill(a.leastSun, { place: rows[rows.length - 1].name })}</span>
            <span className="num text-ink/65">
              {fmt(lang, lo)} {a.unit}
            </span>
          </p>
        </Container>
      </section>
      <section className="py-10 sm:py-14">
        <Container className="grid gap-8 lg:grid-cols-2">
          <Reveal className="rounded-2xl bg-night p-6 text-paper">
            <h2 className="text-2xl">{a.mapTitle}</h2>
            <p className="mt-1 text-sm text-paper/60">{a.mapNote}</p>
            <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label={a.mapTitle}>
              {rows.map((r) => (
                <g key={r.id}>
                  <circle cx={x(r.lon)} cy={y(r.lat)} r="16" fill={colour(r.avg, lo, hi)} opacity="0.18" />
                  <circle cx={x(r.lon)} cy={y(r.lat)} r="6.5" fill={colour(r.avg, lo, hi)} />
                  <text x={x(r.lon) + 10} y={y(r.lat) + 4} fontSize={r.id === rows[0].id ? 13 : 11} fontWeight={r.id === rows[0].id ? 700 : 400} fill={r.id === rows[0].id ? '#d4ff8f' : '#efebe1'} opacity={r.id === rows[0].id ? 1 : 0.75}>
                    {r.name}
                  </text>
                </g>
              ))}
            </svg>
            <div className="mt-3 flex items-center gap-3 font-mono text-xs text-paper/70">
              <span className="num">{fmt(lang, lo)}</span>
              <span className="h-2 flex-1 rounded" style={{ background: `linear-gradient(90deg, ${colour(lo, lo, hi)}, ${colour((lo + hi) / 2, lo, hi)}, ${colour(hi, lo, hi)})` }} />
              <span className="num">{fmt(lang, hi)}</span>
              <span>{a.unit}</span>
            </div>
            <p className="mt-4 text-paper/80">{fill(a.spread, { pct: fmt(lang, (100 * (hi - lo)) / lo) })}</p>
          </Reveal>

          <div className="space-y-8">
            <Reveal className="card max-h-[34rem] overflow-auto p-6">
              <h2 className="text-2xl">{a.rankTitle}</h2>
              <table className="mt-4 w-full text-left">
                <thead className="sticky top-0 bg-[#f6f3ec] font-mono text-xs uppercase tracking-wide text-ink/55">
                  <tr>
                    {a.rankHead.map((h) => (
                      <th key={h} className="py-2 pr-3 font-normal">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="num">
                  {rows.map((r, i) => (
                    <tr key={r.id} className={`border-t border-sand ${i === 0 ? 'bg-lime/40 font-semibold' : ''}`}>
                      <td className="py-2 pr-3">
                        <span className="mr-2 font-mono text-xs text-ink/40">{i + 1}</span>
                        {r.name}
                      </td>
                      <td className="py-2 pr-3 font-medium">{fmt(lang, r.avg)}</td>
                      <td className="py-2 pr-3 text-ink/70">{fmt(lang, r.min)}</td>
                      <td className="py-2 pr-3 text-ink/70">{fmt(lang, r.max)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
            <Reveal className="card p-6">
              <h2 className="text-2xl">{a.yearsTitle}</h2>
              <svg viewBox="0 0 460 220" className="mt-4 w-full" role="img" aria-label={a.yearsTitle}>
                {years.map((d, i) => {
                  const bw = 440 / years.length
                  const h = ((d.v - yMin) / (yMax - yMin)) * 160 + 10
                  return (
                    <g key={d.y}>
                      <rect x={10 + i * bw + 4} y={190 - h} width={bw - 8} height={h} rx="3" fill={i >= 5 ? '#373735' : '#b9ec67'} />
                      <text x={10 + i * bw + bw / 2} y={186 - h} textAnchor="middle" fontSize="11" fill="#373735">
                        {fmt(lang, d.v)}
                      </text>
                      <text x={10 + i * bw + bw / 2} y={208} textAnchor="middle" fontSize="11" fill="#373735" opacity="0.65">
                        {d.y}
                      </text>
                    </g>
                  )
                })}
              </svg>
              <p className="mt-2 text-sm text-ink/65">{a.yearsNote}</p>
            </Reveal>

          </div>
        </Container>
      </section>
    </>
  )
}
