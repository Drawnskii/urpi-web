import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { t } from '@/shared/i18n'

import { chatQueries } from '../api/chat-queries'
import { chatPeriodLabel } from '../model/chat'
import { ChatPreview } from './chat-preview'
import { ChatResponderBadge } from './chat-responder-badge'

interface ClientChatsProps {
  clientId: string
}

// A client's chats, newest first: the current one and the closed ones before it, each a way into it
export function ClientChats({ clientId }: ClientChatsProps) {
  const { data: chats, isPending, isError } = useQuery(chatQueries.clientChats(clientId))

  if (isPending) return <p className="text-body-sm text-muted-foreground">{t('Loading…')}</p>
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        {t('The chats could not be loaded.')}
      </p>
    )
  }
  if (chats.length === 0) return <p className="text-body-sm text-muted-foreground">{t('They haven’t written yet.')}</p>

  return (
    <ul className="flex flex-col gap-1">
      {chats.map((chat) => (
        <li key={chat.id}>
          <Link
            to="/chats/$chatId"
            params={{ chatId: chat.id }}
            className="flex flex-col gap-0.5 rounded-lg p-2 outline-hidden hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate font-medium">{chatPeriodLabel(chat)}</span>
              <ChatResponderBadge status={chat.status} />
            </span>
            <ChatPreview chat={chat} />
          </Link>
        </li>
      ))}
    </ul>
  )
}
