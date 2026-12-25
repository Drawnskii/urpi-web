import { useSuspenseQuery } from '@tanstack/react-query'
import { toast } from 'sonner'

import { SettingRow } from '@/shared/components/setting-row'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { useWriteLock } from '@/shared/hooks'
import { t } from '@/shared/i18n'

import { useChangeAgentSettings } from '../api/agent-mutations'
import { agentQueries } from '../api/agent-queries'
import { AGENT_MODES, type AgentMode } from '../model/agent-settings'

const LABEL = t('Urpi answers')

// When the agent answers the business's chats; saved at once, with the rest of the settings as the server has them
export function AgentModeSetting() {
  const { data: settings } = useSuspenseQuery(agentQueries.settings())
  const lock = useWriteLock()
  const change = useChangeAgentSettings()
  // While it saves, the choice shows what was asked
  const mode = change.isPending ? change.variables.mode : settings.mode

  function handleChange(value: string) {
    change.mutate({ ...settings, mode: value as AgentMode }, { onError: (error) => toast.error(error.message) })
  }

  return (
    <ul>
      <SettingRow label={LABEL} hint={AGENT_MODES[mode].hint}>
        <Select value={mode} disabled={change.isPending || lock !== null} onValueChange={handleChange}>
          <SelectTrigger aria-label={LABEL} className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(AGENT_MODES).map(([value, { label }]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingRow>
    </ul>
  )
}
