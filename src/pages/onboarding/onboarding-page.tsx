import { useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { AddTenantForm, tenantQueries } from '@/features/tenants'
import { useDocumentTitle } from '@/shared/hooks'
import { t } from '@/shared/i18n'

// Never "tenant" in the UI: small business owners say "business"
export function OnboardingPage() {
  const { data: tenants } = useSuspenseQuery(tenantQueries.list())
  const title = t('Let\'s set up your business')
  useDocumentTitle(title)

  // A full reload: the new business starts with an empty cache and its own live stream
  function handleAdded() {
    window.location.assign('/dashboard') // its checklist says what comes next
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 p-6">
      <div className="flex flex-col gap-2">
        <h1>{title}</h1>
        <p className="text-muted-foreground">{t('A short checklist takes you from here to an agent that answers.')}</p>
      </div>
      <AddTenantForm onAdded={handleAdded} />
      {tenants.length > 0 && (
        <Link to="/chats" className="touch-target text-body-sm text-primary underline-offset-4 hover:underline dark:text-secondary">
          {t('Back to your chats')}
        </Link>
      )}
    </div>
  )
}
