import { Container } from '../components/Container'
import { PageHeader } from '../components/PageHeader'
import { Reveal } from '../components/Reveal'
import { useLanguage } from '../i18n/LanguageContext'

export function AboutPage() {
  const { t } = useLanguage()
  const a = t.about
  return (
    <>
      <PageHeader label={a.label} title={a.title} intro={a.intro} palette="sky" />
      <section className="py-20">
        <Container className="grid gap-16 lg:grid-cols-2">
          <Reveal>
            <dl className="divide-y divide-sand border-y border-sand">
              {a.rows.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 py-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
                  <dt className="font-mono text-xs uppercase tracking-wide text-ink/55">{k}</dt>
                  <dd className="break-words">{v}</dd>
                </div>
              ))}
            </dl>
            <h2 className="mt-14 text-2xl">{a.techTitle}</h2>
            <p className="mt-3 text-ink/75">{a.tech}</p>
          </Reveal>
          <Reveal delay={100} className="space-y-12">
            <div>
              <h2 className="text-2xl">{a.dataTitle}</h2>
              <ul className="mt-4 space-y-2 text-ink/80">
                {a.data.map((d) => (
                  <li key={d} className="flex gap-3">
                    <span className="mt-2 h-2 w-2 flex-none bg-lime-2" aria-hidden />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-night p-7 text-paper">
              <p className="label label-dark text-paper/80">{a.aiTitle}</p>
              <p className="mt-4 text-paper/85">{a.ai}</p>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  )
}
