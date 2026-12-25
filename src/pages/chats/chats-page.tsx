import { Outlet, useChildMatches } from '@tanstack/react-router'

import { AgentOffNotice, AgentPausedNotice } from '@/features/agent'
import { ChatList } from '@/features/chats'
import { ClientDeals } from '@/features/deals'
import { ClientPayments } from '@/features/payments'
import { useCurrentTenant } from '@/features/tenants'
import { useLiveEventsStatus, type LiveEventsStatus } from '@/shared/api'
import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

const STREAM_NOTICES: Partial<Record<LiveEventsStatus, string>> = {
  reconnecting: t('Reconnecting…'),
  ended: t('Your session ended. Sign in again.'),
}

export function ChatsPage() {
  // The app opens the stream (app/live-events.ts); this page only shows when it's down
  const streamStatus = useLiveEventsStatus()
  const hasCrm = useCurrentTenant()?.modules.includes('CRM')

  // No child route matched: /chats without a chat selected
  const hasSelectedChat = useChildMatches().length > 0
  const streamNotice = STREAM_NOTICES[streamStatus]

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* One h1 per page; the list and the conversation need no visible title */}
      <h1 className="sr-only">{t('Chats')}</h1>
      <output className="border-b px-3 py-1 text-body-sm empty:hidden">{streamNotice}</output>
      <AgentOffNotice />
      <AgentPausedNotice />
      {/* Fills the rest of the height, so the list's border runs top to bottom with any number of chats.
          minmax(0, 1fr): the open chat never grows past its column, so the list always stays in view.
          Below lg (the sidebar takes 13rem) one pane at a time: the list, or the open chat (with its way back to the list) */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className={cn('min-h-0 lg:block lg:border-r', hasSelectedChat && 'hidden')}>
          <ChatList
            renderClientDetails={(chat) =>
              chat.client_phone_number && (
                <>
                  {hasCrm && <ClientDeals clientId={chat.client_id} phoneNumber={chat.client_phone_number} />}
                  <section aria-label={t('Payments')} className="flex flex-col gap-1">
                    <h4 className="text-body-sm font-medium">{t('Payments')}</h4>
                    <ClientPayments clientId={chat.client_id} />
                  </section>
                </>
              )
            }
          />
        </aside>
        <section className={cn('min-h-0 min-w-0 flex-col lg:flex', hasSelectedChat ? 'flex' : 'hidden')}>
          {hasSelectedChat ? <Outlet /> : <p className="m-auto text-muted-foreground">{t('Select a chat')}</p>}
        </section>
      </div>
    </div>
  )
}
