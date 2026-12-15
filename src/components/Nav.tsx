import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { NAV, ROUTES } from '../constants/routes'
import { useLanguage } from '../i18n/LanguageContext'
import { LANGS } from '../i18n/translations'
import { Logo } from './Logo'

/** Floating tab bar like a control panel: logo, page tabs, language and a lime call to action. */
export function Nav() {
  const { t, lang, setLang } = useLanguage()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [pathname])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const tab = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-md px-3 py-2 text-[0.82rem] font-medium whitespace-nowrap transition-colors ${
      isActive ? 'bg-night text-paper' : 'bg-paper/90 text-ink hover:bg-white'
    }`

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 p-3 sm:p-4">
      <div className={`pointer-events-auto mx-auto flex max-w-[1500px] items-center gap-2 rounded-xl p-1.5 transition-colors ${scrolled || open ? 'bg-ink/70 backdrop-blur-md' : 'bg-transparent'}`}>
        <Link to={ROUTES.home} className="flex items-center gap-2 px-2 text-paper" aria-label="SolarFit">
          <Logo className="h-8 w-8" />
          <span className="hidden text-lg font-medium tracking-tight sm:inline lg:hidden xl:inline">solarfit</span>
        </Link>
        <nav aria-label="Main" className="ml-2 hidden flex-1 gap-1.5 overflow-x-auto lg:flex">
          {NAV.map((key) => (
            <NavLink key={key} to={ROUTES[key]} end={key === 'home'} className={tab}>
              {({ isActive }) => (
                <>
                  {isActive && <span className="h-2 w-2 bg-lime" aria-hidden />}
                  {t.nav[key]}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="flex overflow-hidden rounded-md bg-paper/90" role="group" aria-label={t.common.language}>
            {LANGS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`px-2.5 py-2 font-mono text-xs uppercase ${lang === l ? 'bg-night text-paper' : 'text-ink hover:bg-white'}`}
              >
                {l}
              </button>
            ))}
          </div>
          <Link to={ROUTES.planner} className="hidden rounded-md bg-lime px-4 py-2 text-[0.82rem] font-semibold text-night hover:bg-lime-2 sm:block lg:hidden xl:block">
            {t.common.cta}
          </Link>
          <button type="button" className="rounded-md bg-paper/90 px-3 py-2 text-[0.82rem] font-medium lg:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? t.common.close : t.common.menu}
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Main" className="pointer-events-auto mx-auto mt-2 grid max-w-[1500px] gap-1.5 rounded-xl bg-ink/90 p-2 backdrop-blur-md sm:grid-cols-2 lg:hidden">
          {NAV.map((key) => (
            <NavLink key={key} to={ROUTES[key]} end={key === 'home'} className={tab}>
              {t.nav[key]}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
