import { useEffect, useMemo, useRef, useState } from 'react'
import { Container } from '../components/Container'
import { PageHeader } from '../components/PageHeader'
import { useLanguage } from '../i18n/LanguageContext'
import { bestLayout, COLS, dailyEnergy, DAY_END, DAY_START, isBlocked, LEVELS, lightAt, ROWS, score, sunPosition, type Obstacle } from '../utils/game/shadows'
import { fmt } from '../utils/format'
import { fill } from '../utils/text'

const CELL = 46
const VIEW = { x0: -5, x1: 15, y0: -3.2, y1: 6.4 }
const PLAY_MS = 9000

/** Corners of the shadow a box throws on the ground: footprint plus footprint shifted away from the sun. */
function shadowPolygon(o: Obstacle, elevation: number, azimuth: number): string {
  if (elevation <= 0.5) return ''
  const len = Math.min(40, o.h / Math.tan((elevation * Math.PI) / 180))
  const dx = -Math.sin((azimuth * Math.PI) / 180) * len
  const dy = Math.cos((azimuth * Math.PI) / 180) * len
  const base = [
    [o.x - o.w / 2, o.y - o.d / 2],
    [o.x + o.w / 2, o.y - o.d / 2],
    [o.x + o.w / 2, o.y + o.d / 2],
    [o.x - o.w / 2, o.y + o.d / 2],
  ]
  const pts = [...base, ...base.map(([x, y]) => [x + dx, y + dy])]
  // convex hull (gift wrapping is plenty for 8 points)
  const hull: number[][] = []
  let start = pts.reduce((a, b) => (b[0] < a[0] ? b : a))
  let p = start
  do {
    hull.push(p)
    let q = pts[0] === p ? pts[1] : pts[0]
    for (const r of pts) {
      const cross = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
      if (cross < 0 || (cross === 0 && Math.hypot(r[0] - p[0], r[1] - p[1]) > Math.hypot(q[0] - p[0], q[1] - p[1]))) q = r
    }
    p = q
  } while (p !== start && hull.length < 9)
  start = p
  return hull.map(([x, y]) => `${(x - VIEW.x0) * CELL},${(y - VIEW.y0) * CELL}`).join(' ')
}

export function GamePage() {
  const { t, lang } = useLanguage()
  const g = t.game
  const [levelIndex, setLevelIndex] = useState(0)
  const level = LEVELS[levelIndex]
  const [layout, setLayout] = useState<number[]>([])
  const [hour, setHour] = useState(12)
  const [playing, setPlaying] = useState(false)
  const [collected, setCollected] = useState(0)
  const [result, setResult] = useState<number | null>(null)
  const [showMap, setShowMap] = useState(false)
  const raf = useRef(0)

  useEffect(() => {
    setLayout([])
    setResult(null)
    setCollected(0)
    setHour(12)
  }, [levelIndex])
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const sun = sunPosition(level.declination, hour)
  const light = useMemo(() => lightAt(level, hour), [level, hour])
  const best = useMemo(() => bestLayout(level), [level])
  /** Share of the brightest tile's daily energy, per tile: the "sun map". */
  const sunMap = useMemo(() => {
    const e = dailyEnergy(level)
    const max = Math.max(...e)
    return e.map((v) => (max > 0 ? v / max : 0))
  }, [level])

  function toggle(cell: number) {
    if (playing || isBlocked(level, cell)) return
    setResult(null)
    setLayout((l) => (l.includes(cell) ? l.filter((c) => c !== cell) : l.length < level.panels ? [...l, cell] : l))
  }

  /** Plays the day without scoring, so players can see where the shadows fall. */
  function preview() {
    cancelAnimationFrame(raf.current)
    setPlaying(true)
    const t0 = performance.now()
    const tick = (now: number) => {
      const f = Math.min(1, (now - t0) / 5000)
      setHour(DAY_START + f * (DAY_END - DAY_START))
      if (f < 1) raf.current = requestAnimationFrame(tick)
      else {
        setPlaying(false)
        setHour(12)
      }
    }
    raf.current = requestAnimationFrame(tick)
  }

  function play() {
    if (layout.length !== level.panels) return
    cancelAnimationFrame(raf.current)
    setPlaying(true)
    setResult(null)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = reduce ? 1 : PLAY_MS
    const t0 = performance.now()
    let last = DAY_START
    let sum = 0
    const tick = (now: number) => {
      const f = Math.min(1, (now - t0) / duration)
      const h = DAY_START + f * (DAY_END - DAY_START)
      // integrate in small steps so the counter does not depend on frame rate
      for (let x = last; x < h; x += 0.05) {
        const l = lightAt(level, x)
        sum += layout.reduce((s, c) => s + l[c], 0) * 0.05
      }
      last = h
      setHour(h)
      setCollected(sum)
      if (f < 1) raf.current = requestAnimationFrame(tick)
      else {
        setPlaying(false)
        setResult(score(level, layout))
        setHour(12) // back to midday so the roof is easy to read
      }
    }
    raf.current = requestAnimationFrame(tick)
  }

  const stars = result === null ? 0 : result >= 0.99 ? 3 : result >= 0.85 ? 2 : 1
  const W = (VIEW.x1 - VIEW.x0) * CELL
  const H = (VIEW.y1 - VIEW.y0) * CELL
  const sx = (x: number) => (x - VIEW.x0) * CELL
  const sy = (y: number) => (y - VIEW.y0) * CELL
  // sun marker on an ellipse around the scene, by azimuth
  const az = (sun.azimuth * Math.PI) / 180
  const sunX = W / 2 + Math.sin(az) * (W / 2 - 26)
  const sunY = H / 2 - Math.cos(az) * (H / 2 - 26)
  const clock = `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.floor((hour % 1) * 60)).padStart(2, '0')}`

  return (
    <>
      <PageHeader label={g.label} title={g.title} intro={fill(g.intro, { n: level.panels })} palette="sun" />
      <section className="py-14 sm:py-20">
        <Container className="grid gap-8 xl:grid-cols-[1fr_22rem]">
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2" role="group" aria-label={g.level}>
              {LEVELS.map((_, i) => (
                <button key={i} type="button" disabled={playing} onClick={() => setLevelIndex(i)} aria-pressed={i === levelIndex} className={`rounded-md px-4 py-2 text-sm font-medium ${i === levelIndex ? 'bg-night text-paper' : 'bg-white/60 hover:bg-white'}`}>
                  {g.level} {i + 1} · {g.levels[i].name}
                </button>
              ))}
            </div>
            <p className="mt-3 text-ink/70">{g.levels[levelIndex].text}</p>

            <div className="mt-5 overflow-hidden rounded-2xl bg-[#56634a]">
              <svg viewBox={`0 0 ${W} ${H}`} className="block w-full touch-manipulation select-none" role="application" aria-label={g.hint}>
                <rect width={W} height={H} fill={sun.elevation > 0 ? '#6b7a56' : '#2f3a2a'} />
                {/* roof */}
                <rect x={sx(-0.3)} y={sy(-0.3)} width={(COLS + 0.6) * CELL} height={(ROWS + 0.6) * CELL} rx="6" fill="#4b3a32" />
                {Array.from({ length: COLS * ROWS }, (_, cell) => {
                  const x = cell % COLS
                  const y = Math.floor(cell / COLS)
                  const blocked = isBlocked(level, cell)
                  const panel = layout.includes(cell)
                  const lit = light[cell] > 0
                  const showBest = result !== null && best.includes(cell) && !panel
                  return (
                    <g key={cell} onClick={() => toggle(cell)} className={blocked ? '' : 'cursor-pointer'}>
                      <rect x={sx(x) + 2} y={sy(y) + 2} width={CELL - 4} height={CELL - 4} rx="3" fill={panel ? (lit ? '#2b4f78' : '#16263a') : lit ? '#a5654a' : '#5d3b2e'} stroke={panel ? (lit ? '#8fd3ff' : '#35506d') : 'transparent'} strokeWidth="2" />
                      {showMap && !blocked && (
                        <>
                          <rect x={sx(x) + 2} y={sy(y) + 2} width={CELL - 4} height={CELL - 4} rx="3" fill="#0b0d08" opacity={(1 - sunMap[cell]) * 0.85} pointerEvents="none" />
                          <text x={sx(x) + CELL / 2} y={sy(y) + CELL - 7} textAnchor="middle" fontSize="10" fontFamily="Geist Mono" fill="#efebe1" pointerEvents="none">
                            {Math.round(sunMap[cell] * 100)}
                          </text>
                        </>
                      )}
                      {panel && lit && <rect x={sx(x) + 8} y={sy(y) + 8} width={CELL - 16} height={4} rx="2" fill="#d4ff8f" opacity="0.9" />}
                      {showBest && <rect x={sx(x) + 6} y={sy(y) + 6} width={CELL - 12} height={CELL - 12} rx="3" fill="none" stroke="#d4ff8f" strokeDasharray="4 3" strokeWidth="2" />}
                    </g>
                  )
                })}
                {/* shadows fall on the ground and the roof alike */}
                <g pointerEvents="none">
                  {level.obstacles.map((o, i) => (
                    <polygon key={i} points={shadowPolygon(o, sun.elevation, sun.azimuth)} fill="#0b0d08" opacity="0.38" />
                  ))}
                </g>
                {/* obstacles */}
                {level.obstacles.map((o, i) =>
                  o.kind === 'tree' ? (
                    <g key={i}>
                      <circle cx={sx(o.x)} cy={sy(o.y)} r={(o.w / 2 + 0.35) * CELL} fill="#2f4a25" />
                      <circle cx={sx(o.x) - 6} cy={sy(o.y) - 6} r={(o.w / 2) * CELL * 0.6} fill="#3f6331" />
                      <text x={sx(o.x)} y={sy(o.y) + (o.w / 2 + 0.35) * CELL + 14} textAnchor="middle" fontSize="12" fill="#efebe1">
                        {g.tree}
                      </text>
                    </g>
                  ) : (
                    <g key={i}>
                      <rect x={sx(o.x - o.w / 2)} y={sy(o.y - o.d / 2)} width={o.w * CELL} height={o.d * CELL} rx="3" fill={o.kind === 'house' ? '#8a8172' : '#6b6658'} stroke="#2b2b25" />
                      <text x={sx(o.x)} y={sy(o.y) + 4} textAnchor="middle" fontSize="11" fill="#efebe1">
                        {o.kind === 'house' ? g.house : g.chimney}
                      </text>
                    </g>
                  ),
                )}
                {/* compass + sun */}
                {[
                  [g.north, W / 2, 16],
                  [g.south, W / 2, H - 8],
                  [g.west, 10, H / 2],
                  [g.east, W - 10, H / 2],
                ].map(([l, x, y]) => (
                  <text key={l as string} x={x as number} y={y as number} textAnchor="middle" fontSize="13" fontFamily="Geist Mono" fill="#efebe1" opacity="0.7">
                    {l}
                  </text>
                ))}
                {sun.elevation > 0 && (
                  <g>
                    <circle cx={sunX} cy={sunY} r="22" fill="#ffd666" opacity="0.25" />
                    <circle cx={sunX} cy={sunY} r="11" fill="#ffd666" />
                  </g>
                )}
              </svg>
            </div>
            <p className="mt-3 text-sm text-ink/60">{g.hint}</p>
            <p className="mt-1 text-sm font-medium text-ink/80">{showMap ? g.sunMapNote : g.tip}</p>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl bg-night p-6 text-paper">
              <p className="label label-dark text-paper/80">{fill(g.placed, { n: layout.length, total: level.panels })}</p>
              <dl className="mt-5 grid grid-cols-2 gap-4">
                <div>
                  <dt className="font-mono text-xs uppercase text-paper/55">{g.time}</dt>
                  <dd className="num text-3xl">{clock}</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs uppercase text-paper/55">{g.energy}</dt>
                  <dd className="num text-3xl text-lime">{fmt(lang, collected, 1)}</dd>
                </div>
              </dl>
              <input type="range" min={DAY_START} max={DAY_END} step={0.25} value={hour} disabled={playing} onChange={(e) => setHour(+e.target.value)} className="mt-5" aria-label={g.time} style={{ accentColor: '#d4ff8f' }} />
              <div className="mt-5 grid gap-2">
                <button type="button" className="btn-lime disabled:opacity-40" disabled={playing || layout.length !== level.panels} onClick={play}>
                  {result === null ? g.play : g.replay}
                </button>
                <button type="button" className="rounded-md border border-lime/60 px-4 py-2.5 text-sm text-lime hover:bg-paper/10 disabled:opacity-40" disabled={playing} onClick={preview}>
                  {g.preview}
                </button>
                <button type="button" aria-pressed={showMap} className={`rounded-md border px-4 py-2.5 text-sm disabled:opacity-40 ${showMap ? 'border-lime bg-lime text-night' : 'border-lime/60 text-lime hover:bg-paper/10'}`} disabled={playing} onClick={() => setShowMap((v) => !v)}>
                  {showMap ? g.hideMap : g.sunMap}
                </button>
                <button type="button" className="rounded-md border border-paper/25 px-4 py-2.5 text-sm hover:bg-paper/10 disabled:opacity-40" disabled={playing} onClick={() => (setLayout([]), setResult(null), setCollected(0))}>
                  {g.clear}
                </button>
              </div>
            </div>
            {result !== null && (
              <div className="card p-6" role="status">
                <p className="text-3xl tracking-widest text-[#c9a227]" aria-hidden>
                  {'★'.repeat(stars)}
                  <span className="text-sand">{'★'.repeat(3 - stars)}</span>
                </p>
                <p className="mt-2 text-xl">{fill(g.score, { pct: fmt(lang, result * 100) })}</p>
                <p className="mt-1 text-ink/70">{g.stars[stars - 1]}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="btn-ghost" onClick={() => setLayout(best)}>
                    {g.showBest}
                  </button>
                  {levelIndex < LEVELS.length - 1 && (
                    <button type="button" className="btn-lime" onClick={() => setLevelIndex(levelIndex + 1)}>
                      {g.next}
                    </button>
                  )}
                </div>
              </div>
            )}
            <p className="text-sm leading-relaxed text-ink/70">{g.lesson}</p>
          </aside>
        </Container>
      </section>
    </>
  )
}
