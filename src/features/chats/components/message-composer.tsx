import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowUpIcon, ChevronDownIcon, ClockIcon, LoaderCircleIcon, StickyNoteIcon, Undo2Icon } from 'lucide-react'
import type { ChangeEvent, ClipboardEvent, ReactNode } from 'react'

import { useCurrentTenant } from '@/features/tenants'
import { Button } from '@/shared/components/ui/button'
import { t, tx } from '@/shared/i18n'
import { formatDateTime } from '@/shared/lib'
import { useWriteLock } from '@/shared/hooks'

import { chatQueries } from '../api/chat-queries'
import type { Attachment } from '../hooks/use-attachment'
import { useDraft, type Draft } from '../hooks/use-draft'
import { useSavedReplyPicker } from '../hooks/use-saved-reply-picker'
import { useTypingIndicator } from '../hooks/use-typing-indicator'
import { CAPTION_MAX_LENGTH } from '../model/attachment'
import type { Chat } from '../model/chat'
import { AgentSwitch } from './agent-switch'
import { AttachButton } from './attach-button'
import { AttachmentPreview } from './attachment-preview'
import { ClientChatsPicker } from './client-chats-picker'
import { ComposerCard } from './composer-card'
import { ComposerField } from './composer-field'
import { ComposerForm } from './composer-form'
import { NoteComposer } from './note-composer'
import { SavedReplyPicker } from './saved-reply-picker'
import { SendTemplateDialog } from './send-template-dialog'

// What every shape of the composer takes
interface ComposerProps {
  chat: Chat
}

interface MessageComposerProps extends ComposerProps {
  minutesLeft: number | null // 0: the window is closed; its last hour counted; null before it
  attachment: Attachment // held by the conversation, which files are also dropped on
  isNote: boolean // writing a note, which takes no file: the conversation holds it too
  onNoteChange: (isNote: boolean) => void
}

// A text box for a reply only while free text can go: a closed chat can't be answered, and outside
// the client's service window only a template reaches them. The card says which instead. A note
// reaches nobody, so any chat takes one. A suspended business, or a support session that only looks, writes nothing
// at all, notes included.
// Its drafts and errors belong to one client: the conversation around it is keyed by chat.id
export function MessageComposer({ chat, minutesLeft, attachment, isNote, onNoteChange }: MessageComposerProps) {
  const reply = useDraft(chat.id, 'TEXT')
  const note = useDraft(chat.id, 'NOTE')
  const isSuspended = useCurrentTenant()?.suspended
  const lock = useWriteLock()

  const blocked = isSuspended ? t('Your business is suspended, so nothing can be sent.') : lock
  if (blocked) return <ReadOnlyComposer chat={chat}>{blocked}</ReadOnlyComposer>
  if (isNote) return <NoteComposer draft={note} onClose={() => onNoteChange(false)} />

  const noteButton = <NoteButton onClick={() => onNoteChange(true)} />
  if (chat.status === 'CLOSED') return <ClosedChatNotice chat={chat} noteButton={noteButton} />
  if (minutesLeft === 0) return <ClosedWindowNotice chat={chat} noteButton={noteButton} />
  return (
    <OpenChatComposer
      chat={chat}
      minutesLeft={minutesLeft}
      attachment={attachment}
      draft={reply}
      noteButton={noteButton}
    />
  )
}

// On phones its icon alone, as the row's other actions
function NoteButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="shrink-0 max-sm:px-2"
      aria-label={t('Write a note')}
      title={t('Write a note')}
      onClick={onClick}
    >
      <StickyNoteIcon data-icon="inline-start" aria-hidden="true" />
      <span className="hidden sm:inline">{t('Note')}</span>
    </Button>
  )
}

// What every shape but the note's takes: the way to the note
interface ReplyComposerProps extends ComposerProps {
  noteButton: ReactNode
}

interface OpenChatComposerProps extends ReplyComposerProps, Pick<MessageComposerProps, 'minutesLeft' | 'attachment'> {
  draft: Draft // the message's text, or the attached file's caption
}

function OpenChatComposer({ chat, minutesLeft, attachment, draft, noteButton }: OpenChatComposerProps) {
  const chatId = chat.id
  const typing = useTypingIndicator(chatId)
  const { file, progress } = attachment
  const isSending = progress !== null
  const { content } = draft
  const isCaptionTooLong = file !== null && content.trim().length > CAPTION_MAX_LENGTH
  const canSend = file ? !isSending && !isCaptionTooLong : content.trim() !== ''
  const error =
    attachment.error ??
    (isCaptionTooLong ? t('A caption holds up to {CAPTION_MAX_LENGTH} characters.', { CAPTION_MAX_LENGTH }) : draft.error?.message)

  function write(text: string) {
    draft.setContent(text)
    if (text.trim()) typing.notifyTyping()
  }

  // Not while a file goes: its caption is already sent
  const picker = useSavedReplyPicker(isSending ? '' : content, write)

  function send() {
    if (!canSend) return
    typing.reset()
    // Not optimistic: the file and its caption stay until the server has the message
    if (file) return attachment.send(content.trim(), () => draft.setContent(''))
    draft.send()
    attachment.remove() // why a file couldn't be attached is old news now
  }

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    picker.onChange(event)
    write(event.target.value)
  }

  // A pasted file is attached. Text copied with a picture of itself (Word, Excel) pastes as text
  function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const { files, types } = event.clipboardData
    if (files.length === 0 || types.includes('text/plain')) return
    event.preventDefault()
    attachment.choose([...files])
  }

  return (
    <ComposerForm onSend={send} error={error}>
      {minutesLeft !== null && (
        <p className="flex items-center gap-1.5 px-2 pt-1 text-body-sm text-muted-foreground">
          <ClockIcon aria-hidden="true" className="size-4 shrink-0" />
          {t('Window closes in {minutesLeft} min', { minutesLeft })}
        </p>
      )}
      {picker.isOpen && <SavedReplyPicker picker={picker} />}
      {file && <AttachmentPreview file={file} progress={progress} onRemove={attachment.remove} />}
      {/* Beside the text, not in the actions' row, which has no room left on phones */}
      <div className="flex items-center gap-1">
        <ComposerField
          {...picker.fieldProps}
          value={content}
          onChange={handleChange}
          onKeyDown={picker.onKeyDown} // the open "/" list takes its keys first
          onSend={send}
          onPaste={handlePaste}
          readOnly={isSending}
          placeholder={file ? t('Add a caption') : t('Type, or / for saved replies')}
          aria-label={file ? t('Caption') : t('Message')}
        />
        {noteButton}
      </div>
      <div className="flex items-center gap-2 pointer-coarse:flex-wrap">
        <AttachButton disabled={isSending} onChoose={attachment.choose} />
        <SendTemplateDialog chatId={chatId} label={t('Template')} variant="ghost" size="sm" className="shrink-0">
          <ChevronDownIcon data-icon="inline-end" aria-hidden="true" className="hidden sm:block" />
        </SendTemplateDialog>
        <ClientChatsPicker chat={chat} size="sm" />
        <AgentSwitch chat={chat} size="sm" />
        <Button
          type="submit"
          size="icon"
          className="ml-auto shrink-0 rounded-full"
          disabled={!canSend}
          aria-label={isSending ? t('Sending the file') : t('Send message')}
        >
          {isSending ? (
            <LoaderCircleIcon aria-hidden="true" className="animate-spin" />
          ) : (
            <ArrowUpIcon aria-hidden="true" />
          )}
        </Button>
      </div>
    </ComposerForm>
  )
}

interface ReadOnlyComposerProps extends ComposerProps {
  noteButton?: ReactNode // none when nothing can be changed (suspended, view only): the switch goes with it
  action?: ReactNode
  size?: 'sm' // the row's controls, beside a small action
  children: ReactNode // why there's no text box
}

// The composer's card without a text box: why, then the chats picker, the agent's switch, a note
// and what can be done instead (when nothing can be changed, the chats picker alone). On phones the action is its icon alone, and the picker gets the
// row's room
function ReadOnlyComposer({ chat, noteButton, action, size, children }: ReadOnlyComposerProps) {
  return (
    <div className="p-4">
      <ComposerCard>
        <p className="px-2 py-1 text-body-sm text-muted-foreground">{children}</p>
        <div className="flex items-center gap-2 pointer-coarse:flex-wrap">
          <ClientChatsPicker chat={chat} size={size} />
          {noteButton && (
            <>
              <AgentSwitch chat={chat} size={size} />
              {noteButton}
            </>
          )}
          {action}
        </div>
      </ComposerCard>
    </div>
  )
}

// When it closed, what it means, and the way back to the client's current chat
function ClosedChatNotice({ chat, noteButton }: ReplyComposerProps) {
  const { data: clientChats } = useQuery(chatQueries.clientChats(chat.client_id))
  const current = clientChats?.find((other) => other.status !== 'CLOSED')
  const goToCurrent = current && (
    <Button asChild className="ml-auto shrink-0 max-sm:px-2" size="sm">
      <Link to="/chats/$chatId" params={{ chatId: current.id }} aria-label={t('Go to current chat')}>
        <Undo2Icon data-icon="inline-start" aria-hidden="true" />
        <span className="hidden sm:inline">{t('Go to current chat')}</span>
      </Link>
    </Button>
  )

  return (
    <ReadOnlyComposer chat={chat} noteButton={noteButton} action={goToCurrent} size="sm">
      {chat.closed_at
        ? tx('Closed {time}. Nobody can reply here: if the client writes again, a new chat opens.', {
            time: <time dateTime={chat.closed_at}>{formatDateTime(chat.closed_at)}</time>,
          })
        : t('Closed. Nobody can reply here: if the client writes again, a new chat opens.')}
    </ReadOnlyComposer>
  )
}

// Open, but too long since the client wrote
function ClosedWindowNotice({ chat, noteButton }: ReplyComposerProps) {
  const sendTemplate = <SendTemplateDialog chatId={chat.id} label={t('Send template')} className="ml-auto shrink-0 max-sm:px-2" />

  return (
    <ReadOnlyComposer chat={chat} noteButton={noteButton} action={sendTemplate}>
      {t('This client last wrote over 24 hours ago. WhatsApp only allows templates now.')}
    </ReadOnlyComposer>
  )
}
