import { BotIcon } from 'lucide-react'
import { useId } from 'react'

import { buttonVariants } from '@/shared/components/ui/button'
import { Switch } from '@/shared/components/ui/switch'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/ui/tooltip'
import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

import { useAgentSwitch } from '../hooks/use-agent-switch'
import type { Chat, ChatStatus } from '../model/chat'
import { AGENT_NAME } from '../model/message-author'

const HINTS: Record<ChatStatus, string> = {
  ACTIVE: t('{AGENT_NAME} answers this chat. Turn it off, or just reply, to answer yourself.', { AGENT_NAME }),
  HANDED_OFF: t('{AGENT_NAME} is off: your team answers. Turn it on to have it answer the client\'s next message.', { AGENT_NAME }),
  CLOSED: t('This chat is closed: nobody answers it.'),
}

interface AgentSwitchProps {
  chat: Chat
  size?: 'sm' // that of the buttons it sits beside
}

// Whether the agent answers this chat: on while ACTIVE, off once a member has it, disabled when
// closed. The tooltip says which; a reply by a member turns it off too
export function AgentSwitch({ chat, size }: AgentSwitchProps) {
  const setAnswers = useAgentSwitch(chat)
  const switchId = useId()
  const isClosed = chat.status === 'CLOSED'

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {/* Drawn like the buttons beside it; a label, so a click anywhere in it flips the switch */}
        <label
          htmlFor={switchId}
          className={cn(
            buttonVariants({ variant: 'outline', size }),
            'gap-2',
            // Closed: nothing to press, so no hover or press feedback
            isClosed
              ? 'text-muted-foreground hover:bg-background hover:text-muted-foreground active:not-aria-[haspopup]:translate-y-0 dark:hover:bg-input/30'
              : 'cursor-pointer',
          )}
        >
          <BotIcon aria-hidden="true" />
          <Switch
            id={switchId}
            size="sm"
            checked={chat.status === 'ACTIVE'}
            disabled={isClosed}
            onCheckedChange={setAnswers}
            aria-label={t('{AGENT_NAME} answers this chat', { AGENT_NAME })}
          />
        </label>
      </TooltipTrigger>
      <TooltipContent>{HINTS[chat.status]}</TooltipContent>
    </Tooltip>
  )
}
