import { useQuery } from '@tanstack/react-query'

import { t } from '@/shared/i18n'

import { agentQueries } from '../api/agent-queries'
import { BUDGET_PAUSE_NOTICE, pausedBy } from '../model/agent-usage'

// Over the inbox once the plan's agent messages (D-11) or the month's AI budget are used: Urpi answers no chat, so
// the team does. Nothing while the usage loads or fails: the notice is a courtesy, the chats aren't blocked
export function AgentPausedNotice() {
  const { data: usage } = useQuery(agentQueries.usage())
  const reason = usage && pausedBy(usage)
  if (!reason) return null

  return (
    <p className="border-b bg-muted px-3 py-2 text-body-sm">
      {reason === 'BUDGET'
        ? BUDGET_PAUSE_NOTICE
        : t('Urpi used the plan’s agent messages for this period and stopped answering: your team answers every chat until it renews.')}
    </p>
  )
}
