import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowUpIcon, ChevronDownIcon, ClockIcon, LoaderCircleIcon, Undo2Icon } from 'lucide-react'
import {
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
  type SubmitEvent,
} from 'react'

import { Button } from '@/shared/components/ui/button'
import { Textarea } from '@/shared/components/ui/textarea'
import { formatDateTime } from '@/shared/lib'

import { useAddMessage } from '../api/chat-mutations'
import { chatQueries } from '../api/chat-queries'
import type { Attachment } from '../hooks/use-attachment'
import { useTypingIndicator } from '../hooks/use-typing-indicator'
import { CAPTION_MAX_LENGTH } from '../model/attachment'
import type { Chat } from '../model/chat'
import { AgentSwitch } from './agent-switch'
import { AttachButton } from './attach-button'
import { AttachmentPreview } from './attachment-preview'
import { ClientChatsPicker } from './client-chats-picker'
import { SendTemplateDialog } from './send-template-dialog'

// One card for the text and its actions; it shows the focus ring the textarea gives up
const CARD_CLASS =
  'flex flex-col gap-1 rounded-xl border border-input bg-card p-2 shadow-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50'

// What every shape of the composer takes
interface ComposerProps {
  chat: Chat
}

interface MessageComposerProps extends ComposerProps {
  minutesLeft: number | null // 0: the window is closed; its last hour counted; null before it
  attachment: Attachment // held by the conversation, which files are also dropped on
}

// A text box only while free text can go: a closed chat can't be answered, and outside the client's
// service window only a template reaches them. The card says which instead.
// Its draft and errors belong to one client: the conversation around it is keyed by chat.id
export function MessageComposer(props: MessageComposerProps) {
  // Held here, so it's still there if the window closes and the client writes again
  const [content, setContent] = useState('')
  const { chat, minutesLeft } = props

  if (chat.status === 'CLOSED') return <ClosedChatNotice chat={chat} />
  if (minutesLeft === 0) return <ClosedWindowNotice chat={chat} />
  return <OpenChatComposer {...props} content={content} onContentChange={setContent} />
}

interface OpenChatComposerProps extends MessageComposerProps {
  content: string // the message's text, or the attached file's caption
  onContentChange: (content: string) => void
}

function OpenChatComposer({ chat, minutesLeft, attachment, content, onContentChange }: OpenChatComposerProps) {
  const chatId = chat.id
  const addMessage = useAddMessage(chatId)
  const typing = useTypingIndicator(chatId)
  const { file, progress } = attachment
  const isSending = progress !== null
  const isCaptionTooLong = file !== null && content.trim().length > CAPTION_MAX_LENGTH
  const canSend = file ? !isSending && !isCaptionTooLong : content.trim() !== ''
  const error =
    attachment.error ??
    (isCaptionTooLong ? `A caption holds up to ${CAPTION_MAX_LENGTH} characters.` : addMessage.error?.message)

  function send() {
    if (!canSend) return
    typing.reset()
    // Not optimistic: the file and its caption stay until the server has the message
    if (file) return attachment.send(content.trim(), () => onContentChange(''))
    // The message shows at once (optimistic); if the send fails, it's removed and the text comes back
    addMessage.mutate({ content }, { onError: () => onContentChange(content) })
    onContentChange('')
    attachment.remove() // why a file couldn't be attached is old news now
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    send()
  }

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    onContentChange(event.target.value)
    if (event.target.value.trim()) typing.notifyTyping()
  }

  // Enter sends; Shift+Enter adds a new line
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      send()
    }
  }

  // A pasted file is attached. Text copied with a picture of itself (Word, Excel) pastes as text
  function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const { files, types } = event.clipboardData
    if (files.length === 0 || types.includes('text/plain')) return
    event.preventDefault()
    attachment.choose([...files])
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 p-4">
      <div className={CARD_CLASS}>
        {minutesLeft !== null && (
          <p className="flex items-center gap-1.5 px-2 pt-1 text-body-sm text-muted-foreground">
            <ClockIcon aria-hidden="true" className="size-4 shrink-0" />
            Window closes in {minutesLeft} min
          </p>
        )}
        {file && <AttachmentPreview file={file} progress={progress} onRemove={attachment.remove} />}
        {/* Grows with the text (shadcn's field-sizing-content, CSS only) up to 200px, then scrolls */}
        <Textarea
          value={content}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          readOnly={isSending}
          placeholder={file ? 'Add a caption' : 'Type anything'}
          aria-label={file ? 'Caption' : 'Message'}
          rows={1}
          className="max-h-50 min-h-10 resize-none rounded-none border-0 bg-transparent px-2 text-body-sm shadow-none focus-visible:ring-0 md:text-body-sm dark:bg-transparent"
        />
        <div className="flex items-center gap-2">
          <AttachButton disabled={isSending} onChoose={attachment.choose} />
          <SendTemplateDialog chatId={chatId} label="Template" variant="ghost" size="sm" className="shrink-0">
            <ChevronDownIcon data-icon="inline-end" aria-hidden="true" className="hidden sm:block" />
          </SendTemplateDialog>
          <ClientChatsPicker chat={chat} size="sm" />
          <AgentSwitch chat={chat} size="sm" />
          <Button
            type="submit"
            size="icon"
            className="ml-auto shrink-0 rounded-full"
            disabled={!canSend}
            aria-label={isSending ? 'Sending the file' : 'Send message'}
          >
            {isSending ? (
              <LoaderCircleIcon aria-hidden="true" className="animate-spin" />
            ) : (
              <ArrowUpIcon aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-body-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  )
}

interface ReadOnlyComposerProps extends ComposerProps {
  action: ReactNode
  size?: 'sm' // the row's controls, beside a small action
  children: ReactNode // why there's no text box
}

// The composer's card without a text box: why, then the chats picker, the agent's switch and what
// can be done instead. On phones the action is its icon alone, and the picker gets the row's room
function ReadOnlyComposer({ chat, action, size, children }: ReadOnlyComposerProps) {
  return (
    <div className="p-4">
      <div className={CARD_CLASS}>
        <p className="px-2 py-1 text-body-sm text-muted-foreground">{children}</p>
        <div className="flex items-center gap-2">
          <ClientChatsPicker chat={chat} size={size} />
          <AgentSwitch chat={chat} size={size} />
          {action}
        </div>
      </div>
    </div>
  )
}

// When it closed, what it means, and the way back to the client's current chat
function ClosedChatNotice({ chat }: ComposerProps) {
  const { data: clientChats } = useQuery(chatQueries.clientChats(chat.client_id))
  const current = clientChats?.find((other) => other.status !== 'CLOSED')
  const goToCurrent = current && (
    <Button asChild className="ml-auto shrink-0 max-sm:px-2" size="sm">
      <Link to="/chats/$chatId" params={{ chatId: current.id }} aria-label="Go to current chat">
        <Undo2Icon data-icon="inline-start" aria-hidden="true" />
        <span className="hidden sm:inline">Go to current chat</span>
      </Link>
    </Button>
  )

  return (
    <ReadOnlyComposer chat={chat} action={goToCurrent} size="sm">
      Closed {chat.closed_at && <time dateTime={chat.closed_at}>{formatDateTime(chat.closed_at)}</time>}. Nobody can
      reply here: if the client writes again, a new chat opens.
    </ReadOnlyComposer>
  )
}

// Open, but too long since the client wrote
function ClosedWindowNotice({ chat }: ComposerProps) {
  const sendTemplate = <SendTemplateDialog chatId={chat.id} label="Send template" className="ml-auto shrink-0 max-sm:px-2" />

  return (
    <ReadOnlyComposer chat={chat} action={sendTemplate}>
      This client last wrote over 24 hours ago. WhatsApp only allows templates now.
    </ReadOnlyComposer>
  )
}
