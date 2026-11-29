import { PaperclipIcon } from 'lucide-react'

import { useAttachment } from '../hooks/use-attachment'
import { useFileDrop } from '../hooks/use-file-drop'
import { useServiceWindow } from '../hooks/use-service-window'
import type { Chat } from '../model/chat'
import { MessageComposer } from './message-composer'
import { MessageList } from './message-list'

interface ChatConversationProps {
  chat: Chat
}

// An open chat: its messages with the composer under them, all of it one area to drop a file on.
// Key it by chat.id: its draft, attached file and errors belong to one client
export function ChatConversation({ chat }: ChatConversationProps) {
  const minutesLeft = useServiceWindow(chat.window_expires_at)
  const attachment = useAttachment(chat.id)
  // As the composer: no free-form message, so no file, to a closed chat or outside the window
  const canAttach = chat.status !== 'CLOSED' && minutesLeft !== 0 && attachment.progress === null
  const drop = useFileDrop(canAttach ? attachment.choose : null)

  return (
    <div className="relative flex min-h-0 flex-1 flex-col" {...drop.handlers}>
      <MessageList chatId={chat.id}>
        <MessageComposer chat={chat} minutesLeft={minutesLeft} attachment={attachment} />
      </MessageList>
      {drop.isOver && (
        // Over the whole area and out of the pointer's way, so the area keeps getting the drag
        <div className="pointer-events-none absolute inset-2 z-30 flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary bg-background/90 p-4 text-center">
          <PaperclipIcon aria-hidden="true" className="size-6" />
          <p>Drop an image or a PDF to attach it</p>
        </div>
      )}
    </div>
  )
}
