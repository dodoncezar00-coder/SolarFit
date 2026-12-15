import type { ReactNode } from 'react'
import { FlowField } from './FlowField'

/** Dark band at the top of every inner page, with a quiet flow field behind the title. */
export function PageHeader({ label, title, intro, palette = 'sun', children }: { label: string; title: string; intro?: string; palette?: 'sun' | 'lime' | 'sky'; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-night text-paper">
      <div className="absolute inset-0 opacity-70">
        <FlowField palette={palette} seed={title.length} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-transparent" />
      <div className="relative mx-auto max-w-[1500px] px-5 pb-14 pt-36 sm:px-8 sm:pb-20 sm:pt-44">
        <p className="label label-dark text-paper/85">{label}</p>
        <h1 className="mt-5 max-w-5xl text-[clamp(2.4rem,6vw,5.2rem)] leading-[1.02]">{title}</h1>
        {intro && <p className="mt-6 max-w-2xl text-lg text-paper/75">{intro}</p>}
        {children}
      </div>
    </section>
  )
}
