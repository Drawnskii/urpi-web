import { useQuery } from '@tanstack/react-query'

import { agentQueries } from '../api/agent-queries'

// Over the inbox once the plan's agent messages are used (D-11): Urpi answers no chat until the next period, so
// the team does. Nothing while the usage loads or fails: the notice is a courtesy, the chats aren't blocked
export function AgentPausedNotice() {
  const { data: usage } = useQuery(agentQueries.usage())
  if (!usage?.paused) return null

  return (
    <p className="border-b bg-muted px-3 py-2 text-body-sm">
      Urpi used the plan’s agent messages for this period and stopped answering: your team answers every chat until it
      renews.
    </p>
  )
}
