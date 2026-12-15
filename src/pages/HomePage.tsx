import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { FlowField } from '../components/FlowField'
import { Reveal } from '../components/Reveal'
import { RoofSketch } from '../components/RoofSketch'
import { ROUTES } from '../constants/routes'
import { useLanguage } from '../i18n/LanguageContext'

const PANEL_LINKS = [ROUTES.problem, ROUTES.solution, ROUTES.research] as const
const PANEL_LOOK = [
  { palette: 'sun', background: '43,30,20', seed: 11 },
  { palette: 'lime', background: '20,26,18', seed: 23 },
  { palette: 'sky', background: '16,22,30', seed: 37 },
] as const

export function HomePage() {
  const { t } = useLanguage()
  const h = t.home
  return (
    <>
      {/* hero */}
      <section className="relative h-[100svh] min-h-[640px] overflow-hidden bg-night text-paper">
        <div className="absolute inset-0">
          <FlowField palette="sun" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-night/80 via-transparent to-night/30" />
        <Container className="relative flex h-full flex-col justify-end gap-8 pb-10 lg:flex-row lg:items-end lg:justify-between lg:pb-14">
          <div className="max-w-3xl">
            <p className="label label-dark text-paper/85">{h.heroLabel}</p>
            <h1 className="mt-5 text-[clamp(3rem,8.5vw,7.5rem)] leading-[0.95]">{h.heroTitle}</h1>
            <p className="mt-6 max-w-xl text-lg text-paper/80">{h.heroSub}</p>
          </div>
          <div className="w-full max-w-md rounded-xl border border-paper/15 bg-night/70 p-5 backdrop-blur-md">
            <p className="label label-dark text-paper/85">{h.cardLabel}</p>
            <p className="mt-4 leading-relaxed text-paper/90">{h.cardText}</p>
            <Link to={ROUTES.planner} className="btn-lime mt-5">
              {h.cardCta}
            </Link>
          </div>
        </Container>
      </section>

      {/* statement + numbers */}
      <section className="py-24 sm:py-32">
        <Container>
          <Reveal className="grid gap-10 lg:grid-cols-[1fr_2fr]">
            <p className="label">{t.common.sdg}</p>
            <p className="text-[clamp(1.6rem,3.2vw,2.8rem)] leading-[1.15] tracking-tight text-ink">{h.statement}</p>
          </Reveal>
          <div className="mt-20 grid gap-px overflow-hidden rounded-xl bg-sand/70 sm:grid-cols-2 lg:grid-cols-4">
            {h.stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 90} className="bg-paper p-7">
                <p className="num text-5xl font-medium tracking-tight">{s.value}</p>
                <p className="mt-3 text-ink/70">{s.label}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* three big panels */}
      <section className="space-y-4 px-3 pb-4 sm:px-4">
        {h.panels.map((p, i) => (
          <article key={p.title} className="relative h-[82svh] min-h-[520px] overflow-hidden rounded-2xl text-paper">
            <div className="absolute inset-0">
              <FlowField palette={PANEL_LOOK[i].palette} background={PANEL_LOOK[i].background} seed={PANEL_LOOK[i].seed} />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="relative flex h-full flex-col justify-end gap-6 p-6 sm:p-10 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="label label-dark text-paper/85">{p.label}</p>
                <h2 className="mt-4 text-[clamp(2.6rem,7vw,6rem)] leading-none">{p.title}</h2>
              </div>
              <div className="max-w-sm">
                <p className="leading-relaxed text-paper/85">{p.text}</p>
                <Link to={PANEL_LINKS[i]} className="btn-lime mt-5 w-full">
                  {p.cta}
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* game teaser */}
      <section className="py-24 sm:py-32">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <p className="label">{h.playLabel}</p>
            <h2 className="mt-5 text-[clamp(2.2rem,5vw,4.2rem)] leading-[1.02]">{h.playTitle}</h2>
            <p className="mt-5 max-w-md text-lg text-ink/75">{h.playText}</p>
            <Link to={ROUTES.game} className="btn-lime mt-7">
              {h.playCta}
            </Link>
          </Reveal>
          <Reveal delay={120}>
            <RoofSketch />
          </Reveal>
        </Container>
      </section>
    </>
  )
}
