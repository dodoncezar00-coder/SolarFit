import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { PageHeader } from '../components/PageHeader'
import { Reveal } from '../components/Reveal'
import { ROUTES } from '../constants/routes'
import { useLanguage } from '../i18n/LanguageContext'

export function ProblemPage() {
  const { t } = useLanguage()
  const p = t.problem
  return (
    <>
      <PageHeader label={p.label} title={p.title} intro={p.intro} palette="sun" />
      <section className="py-20">
        <Container>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {p.facts.map((f, i) => (
              <Reveal key={f.value} delay={i * 80} className="card flex flex-col p-6">
                <p className="num text-4xl font-medium tracking-tight">{f.value}</p>
                <p className="mt-3 flex-1 text-ink/80">{f.label}</p>
                <p className="mt-5 font-mono text-[0.7rem] uppercase tracking-wide text-ink/50">
                  {t.common.source}: {f.source}
                </p>
              </Reveal>
            ))}
          </div>
          <div className="mt-20 space-y-16">
            {p.sections.map((s, i) => (
              <Reveal key={s.title} className="grid gap-6 border-t border-sand pt-10 lg:grid-cols-[1fr_1.6fr]">
                <div className="flex gap-4">
                  <span className="font-mono text-sm text-ink/50">0{i + 1}</span>
                  <h2 className="text-3xl leading-tight">{s.title}</h2>
                </div>
                <p className="text-lg leading-relaxed text-ink/80">{s.text}</p>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-24 rounded-2xl bg-night p-8 text-paper sm:p-12">
            <p className="label label-dark text-paper/80">{t.common.sdg}</p>
            <p className="mt-6 max-w-4xl text-[clamp(1.5rem,3vw,2.4rem)] leading-snug">{p.goal}</p>
            <Link to={ROUTES.solution} className="btn-lime mt-8">
              {p.cta}
            </Link>
          </Reveal>
        </Container>
      </section>
    </>
  )
}
