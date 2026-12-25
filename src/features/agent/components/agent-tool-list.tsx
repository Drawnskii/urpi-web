import { useSuspenseQuery } from '@tanstack/react-query'
import { toast } from 'sonner'

import { useCurrentTenant } from '@/features/tenants'
import { SettingRow } from '@/shared/components/setting-row'
import { Switch } from '@/shared/components/ui/switch'
import { t } from '@/shared/i18n'

import { useSwitchAgentTool } from '../api/agent-mutations'
import { agentQueries } from '../api/agent-queries'
import { offeredTools, toolLabel, type AgentTool } from '../model/agent-tool'

function hintOf(tool: AgentTool) {
  if (tool.is_always_on) return t('Always on.')
  if (tool.requires_confirmation) return t('Only once the client confirms it.')
}

// What Urpi may do, each on or off; those of a module that's off aren't shown. Saved at once
export function AgentToolList() {
  const tenant = useCurrentTenant()
  const { data: tools } = useSuspenseQuery(agentQueries.tools())
  const switchTool = useSwitchAgentTool()

  function handleChange(name: string, enabled: boolean) {
    switchTool.mutate({ name, enabled }, { onError: (error) => toast.error(error.message) })
  }

  return (
    <ul className="flex flex-col gap-2">
      {offeredTools(tools, tenant?.modules ?? []).map((tool) => {
        const label = toolLabel(tool.name)
        const isSaving = switchTool.isPending && switchTool.variables.name === tool.name
        return (
          <SettingRow key={tool.name} label={label} hint={hintOf(tool)}>
            <Switch
              aria-label={label}
              checked={isSaving ? switchTool.variables.enabled : tool.enabled}
              disabled={tool.is_always_on || isSaving}
              onCheckedChange={(enabled) => handleChange(tool.name, enabled)}
            />
          </SettingRow>
        )
      })}
    </ul>
  )
}
