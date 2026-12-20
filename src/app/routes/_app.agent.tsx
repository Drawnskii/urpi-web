import { createFileRoute } from '@tanstack/react-router'

import { agentQueries } from '@/features/agent'
import { AgentPage } from '@/pages/agent/agent-page'
import { AgentPageSkeleton } from '@/pages/agent/agent-page-skeleton'

// The tab is in the address: the settings (the default, left out) or what the agent costs
export const Route = createFileRoute('/_app/agent')({
  validateSearch: (search: Record<string, unknown>): { tab?: 'usage' } => ({
    tab: search.tab === 'usage' ? 'usage' : undefined,
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(agentQueries.settings()),
      context.queryClient.ensureQueryData(agentQueries.tools()),
    ]),
  pendingComponent: AgentPageSkeleton,
  component: AgentPage,
})
