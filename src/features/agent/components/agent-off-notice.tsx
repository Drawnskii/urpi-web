import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { canOpen, useCurrentTenant } from '@/features/tenants'
import { t } from '@/shared/i18n'

import { agentQueries } from '../api/agent-queries'

// Over the inbox while Urpi is off for the whole business: each chat's own switch can't turn it on then.
// Who manages the agent gets the way to turn it on
export function AgentOffNotice() {
  const tenant = useCurrentTenant()
  const { data: settings } = useQuery(agentQueries.settings())
  if (settings?.mode !== 'OFF') return null

  return (
    <p className="border-b bg-muted px-3 py-2 text-body-sm">
      {t('Urpi is off for every chat: your team answers them all.')}{' '}
      {canOpen(tenant, '/agent') && (
        <Link to="/agent" className="font-medium underline underline-offset-4">
          {t('Turn it on')}
        </Link>
      )}
    </p>
  )
}
