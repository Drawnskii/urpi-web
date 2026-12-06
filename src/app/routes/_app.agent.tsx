import { createFileRoute } from '@tanstack/react-router'

import { agentQueries } from '@/features/agent'
import { AgentPage } from '@/pages/agent/agent-page'
import { AgentPageSkeleton } from '@/pages/agent/agent-page-skeleton'

export const Route = createFileRoute('/_app/agent')({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(agentQueries.settings()),
      context.queryClient.ensureQueryData(agentQueries.tools()),
    ]),
  pendingComponent: AgentPageSkeleton,
  component: AgentPage,
})
