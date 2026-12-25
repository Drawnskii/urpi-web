import { BotIcon, UserIcon, type LucideIcon } from 'lucide-react'

import { Badge } from '@/shared/components/ui/badge'
import { t } from '@/shared/i18n'

import type { ChatStatus } from '../model/chat'

const RESPONDERS: Record<ChatStatus, { label: string; Icon?: LucideIcon }> = {
  ACTIVE: { label: t('Agent'), Icon: BotIcon },
  HANDED_OFF: { label: t('Person'), Icon: UserIcon },
  CLOSED: { label: t('Closed') },
}

// Who answers the chat, at a glance: the agent, a person on the team, or nobody (closed)
export function ChatResponderBadge({ status }: { status: ChatStatus }) {
  const { label, Icon } = RESPONDERS[status]

  return (
    <Badge variant="outline">
      {Icon && <Icon data-icon="inline-start" aria-hidden="true" />}
      {label}
    </Badge>
  )
}
