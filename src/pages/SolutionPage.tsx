import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { PageHeader } from '../components/PageHeader'
import { Reveal } from '../components/Reveal'
import { ROUTES } from '../constants/routes'
import { useLanguage } from '../i18n/LanguageContext'

export function SolutionPage() {
  const { t } = useLanguage()
  const s = t.solution
  return (
    <>
      <PageHeader label={s.label} title={s.title} intro={s.intro} palette="lime" />
      <section className="py-20">
        <Container>
          <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {s.steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 90} className="card h-full p-6">
                <li className="list-none">
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-lime font-mono text-night">{i + 1}</span>
                  <h2 className="mt-6 text-2xl">{step.title}</h2>
                  <p className="mt-3 text-ink/75">{step.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>

          <Reveal className="mt-24">
            <p className="label">{s.methodsTitle}</p>
          </Reveal>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {s.methods.map((m, i) => (
              <Reveal key={m.name} delay={i * 90} className={`h-full rounded-2xl p-7 ${m.name === 'C' ? 'bg-night text-paper' : 'card'}`}>
                <span className={`font-mono text-6xl ${m.name === 'C' ? 'text-lime' : 'text-ink/30'}`}>{m.name}</span>
                <h3 className="mt-6 text-2xl">{m.title}</h3>
                <p className={`mt-3 ${m.name === 'C' ? 'text-paper/75' : 'text-ink/75'}`}>{m.text}</p>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-24 grid gap-8 border-t border-sand pt-10 lg:grid-cols-[1fr_1.6fr]">
            <h2 className="text-3xl">{s.privacyTitle}</h2>
            <div>
              <p className="text-lg text-ink/80">{s.privacy}</p>
              <Link to={ROUTES.planner} className="btn-lime mt-8">
                {s.cta}
              </Link>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  )
}
