import { ArchiveIcon } from 'lucide-react'
import { useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from '@/shared/components/ui/alert-dialog'
import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

import { useCloseChat } from '../api/chat-mutations'
import type { Chat } from '../model/chat'

interface CloseChatButtonProps {
  chat: Chat
  size: 'icon' | 'icon-sm'
}

// The icon button next to the client's chats picker. Closing can't be undone, so it always asks
// first and says what happens; the dialog stays open until the server confirms, or shows why not
export function CloseChatButton({ chat, size }: CloseChatButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const closeChat = useCloseChat(chat.id)
  const isClosed = chat.status === 'CLOSED'
  const client = chat.client_name ?? t('the client')

  function handleOpenChange(open: boolean) {
    setIsOpen(open)
    if (!open) closeChat.reset()
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size={size}
          className="shrink-0"
          disabled={isClosed}
          aria-label={t('Close chat')}
          title={isClosed ? t('This chat is closed') : t('Close chat')}
        >
          <ArchiveIcon aria-hidden="true" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <DialogView
          alert
          title={t('Close this chat?')}
          description={
            <>
              <p>{t('Once it\'s closed:')}</p>
              <ul className="list-disc pl-5">
                <li>{t('Nobody answers it any more: not the agent, and no one on your team can reply in it.')}</li>
                <li>{t('Its messages stay. Find them in this client\'s past chats, next to the message box.')}</li>
                <li>{t('If {client} writes again, a new chat opens, and the agent starts it without this chat\'s history.', { client })}</li>
              </ul>
              <p>{t('You can\'t reopen it.')}</p>
            </>
          }
          cancelLabel={t('Keep it open')}
          onCancel={() => handleOpenChange(false)}
          error={closeChat.error?.message}
          submit={{
            label: t('Close chat'),
            pendingLabel: t('Closing…'),
            isPending: closeChat.isPending,
            destructive: true,
            onSubmit: () => closeChat.mutate(undefined, { onSuccess: () => setIsOpen(false) }),
          }}
        />
      </AlertDialogContent>
    </AlertDialog>
  )
}
