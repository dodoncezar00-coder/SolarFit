import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { ROUTES } from './constants/routes'
import { LanguageProvider, useLanguage } from './i18n/LanguageContext'
import { AboutPage } from './pages/AboutPage'
import { AtlasPage } from './pages/AtlasPage'
import { GamePage } from './pages/GamePage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PlannerPage } from './pages/PlannerPage'
import { ProblemPage } from './pages/ProblemPage'
import { SolutionPage } from './pages/SolutionPage'

/** The research page carries the benchmark data, so it loads only when opened. */
const ResearchPage = lazy(() => import('./pages/ResearchPage').then((m) => ({ default: m.ResearchPage })))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

function Shell() {
  const { t } = useLanguage()
  return (
    <div className="min-h-screen">
      <a href="#main" className="fixed left-4 top-4 z-[60] -translate-y-24 rounded-md bg-lime px-4 py-2 font-semibold text-night focus:translate-y-0">
        {t.common.skip}
      </a>
      <ScrollToTop />
      <Nav />
      <main id="main">
        <Routes>
          <Route path={ROUTES.home} element={<HomePage />} />
          <Route path={ROUTES.problem} element={<ProblemPage />} />
          <Route path={ROUTES.solution} element={<SolutionPage />} />
          <Route path={ROUTES.planner} element={<PlannerPage />} />
          <Route path={ROUTES.atlas} element={<AtlasPage />} />
          <Route path={ROUTES.game} element={<GamePage />} />
          <Route
            path={ROUTES.research}
            element={
              <Suspense fallback={<div className="min-h-screen bg-night" aria-busy="true" />}>
                <ResearchPage />
              </Suspense>
            }
          />
          <Route path={ROUTES.about} element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <Shell />
    </LanguageProvider>
  )
}
