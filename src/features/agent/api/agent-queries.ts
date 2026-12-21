import { queryOptions } from '@tanstack/react-query'

import { agentApi } from './agent-api'

// The mutations write by these keys: change both together
export const agentKeys = {
  all: ['agent'] as const,
  settings: () => [...agentKeys.all, 'settings'] as const,
  tools: () => [...agentKeys.all, 'tools'] as const,
  usage: () => [...agentKeys.all, 'usage'] as const,
}

export const agentQueries = {
  settings: () => queryOptions({ queryKey: agentKeys.settings(), queryFn: agentApi.getSettings }),
  tools: () => queryOptions({ queryKey: agentKeys.tools(), queryFn: agentApi.listTools }),
  // The count moves with every reply, but a meter is read, not watched: a minute old is fine
  usage: () => queryOptions({ queryKey: agentKeys.usage(), queryFn: agentApi.getUsage, staleTime: 60_000 }),
}
