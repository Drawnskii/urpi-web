import { Link } from '@tanstack/react-router'

import { t } from '@/shared/i18n'

export function NotFoundPage() {
  return (
    <div className="flex flex-1 flex-col gap-3 p-6">
      <h1>{t('Page not found')}</h1>
      <p>
        <Link to="/">{t('Back to the home page')}</Link>
      </p>
    </div>
  )
}
