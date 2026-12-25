import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'
import { ArrowLeftIcon } from 'lucide-react'

import { ChatConversation, chatDisplayName, chatQueries, ChatResponderBadge } from '@/features/chats'
import { CreateLeadButton } from '@/features/deals'
import { useCurrentTenant } from '@/features/tenants'
import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

const route = getRouteApi('/_app/chats/$chatId')

export function ChatPage() {
  const { chatId } = route.useParams()
  // The chat itself (its client and whether it's closed), loaded with its messages by the route
  const { data: chat } = useSuspenseQuery(chatQueries.detail(chatId))
  const hasCrm = useCurrentTenant()?.modules.includes('CRM')

  return (
    <>
      {/* Whose chat this is and what to do with them. Below lg one pane at a time (ChatsPage): the way back to the
          list too */}
      <header className="flex h-12 shrink-0 items-center gap-2 border-b px-2">
        <Button asChild variant="ghost" size="icon-sm" className="lg:hidden">
          <Link to="/chats" aria-label={t('Back to chats')}>
            <ArrowLeftIcon aria-hidden="true" />
          </Link>
        </Button>
        <h2 className="mr-auto truncate text-h4 lg:pl-2">{chatDisplayName(chat)}</h2>
        <ChatResponderBadge status={chat.status} />
        {hasCrm && (
          <CreateLeadButton
            chatId={chat.id}
            clientId={chat.client_id}
            clientLabel={chat.client_name ?? chat.client_phone_number ?? t('The client')}
          />
        )}
      </header>
      {/* Keyed: this page stays mounted between chats, and a draft or a file must never follow to
          another client */}
      <ChatConversation key={chat.id} chat={chat} />
    </>
  )
}
