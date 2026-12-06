import { useMutation, useQueryClient } from '@tanstack/react-query'

import type { AgentTool } from '../model/agent-tool'
import { agentApi } from './agent-api'
import { agentKeys } from './agent-queries'

export function useChangeAgentSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: agentApi.changeSettings,
    onSuccess: (settings) => queryClient.setQueryData(agentKeys.settings(), settings),
  })
}

// The list holds the tool as the server answered it
export function useSwitchAgentTool() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ name, enabled }: { name: string; enabled: boolean }) => agentApi.switchTool(name, enabled),
    onSuccess: (tool) =>
      queryClient.setQueryData<AgentTool[]>(agentKeys.tools(), (tools) =>
        tools?.map((each) => (each.name === tool.name ? tool : each)),
      ),
  })
}

export function useTestChat() {
  return useMutation({ mutationFn: agentApi.testChat })
}
