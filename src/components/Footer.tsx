import { Link } from 'react-router-dom'
import { NAV, ROUTES, SITE } from '../constants/routes'
import { useLanguage } from '../i18n/LanguageContext'
import { Logo } from './Logo'

export function Footer() {
  const { t } = useLanguage()
  return (
    <footer className="bg-night text-paper">
      <div className="mx-auto grid max-w-[1500px] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <Logo className="h-9 w-9 text-lime" />
            <span className="text-2xl font-medium tracking-tight">solarfit</span>
          </div>
          <p className="mt-5 max-w-sm text-paper/70">{t.footer.tagline}</p>
          <p className="label label-dark mt-8 text-paper/80">{t.common.sdg}</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 content-start gap-x-6 gap-y-2.5 text-paper/80">
          {NAV.map((k) => (
            <Link key={k} to={ROUTES[k]} className="hover:text-lime">
              {t.nav[k]}
            </Link>
          ))}
        </nav>
        <div className="space-y-3 text-sm text-paper/60">
          <p>{t.footer.data}</p>
          <p>{t.footer.privacy}</p>
          <p>
            <a href={SITE.repo} className="text-lime underline-offset-4 hover:underline" target="_blank" rel="noreferrer">
              {t.footer.code} ↗
            </a>
          </p>
          <p>{t.footer.made}</p>
        </div>
      </div>
    </footer>
  )
}
