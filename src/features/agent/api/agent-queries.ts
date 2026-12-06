import { queryOptions } from '@tanstack/react-query'

import { agentApi } from './agent-api'

// The mutations write by these keys: change both together
export const agentKeys = {
  all: ['agent'] as const,
  settings: () => [...agentKeys.all, 'settings'] as const,
  tools: () => [...agentKeys.all, 'tools'] as const,
}

export const agentQueries = {
  settings: () => queryOptions({ queryKey: agentKeys.settings(), queryFn: agentApi.getSettings }),
  tools: () => queryOptions({ queryKey: agentKeys.tools(), queryFn: agentApi.listTools }),
}
