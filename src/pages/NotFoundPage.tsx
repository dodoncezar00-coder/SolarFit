import { Link } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { ROUTES } from '../constants/routes'
import { useLanguage } from '../i18n/LanguageContext'

export function NotFoundPage() {
  const { t } = useLanguage()
  return (
    <PageHeader label="404" title={t.notFound.title} intro={t.notFound.text}>
      <Link to={ROUTES.home} className="btn-lime mt-8">
        {t.common.back}
      </Link>
    </PageHeader>
  )
}
