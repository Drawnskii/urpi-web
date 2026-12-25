import { RotateCcwIcon, SendIcon } from 'lucide-react'
import { useId, useState, type SubmitEvent } from 'react'
import { toast } from 'sonner'

import { MessageBubble, TypingDots, type Message } from '@/features/chats'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { t } from '@/shared/i18n'

import { useTestChat } from '../api/agent-mutations'
import { toolLabel } from '../model/agent-tool'
import { conversationToSend, TEST_CHAT_LIMITS, type TestChatMessage, type TestChatReply } from '../model/test-chat'

// A bubble of the conversation, with what the agent did for it
interface Line extends TestChatMessage {
  id: string
  at: string // ISO 8601: the bubble's time
  reply?: TestChatReply // the agent's lines: the tools it called, whether it handed off
}

// The chat the bubbles belong to: they are text, so no file is ever fetched through it
const TEST_CHAT_ID = 'test-chat'

function bubbleOf(line: Line): Message {
  return {
    id: line.id,
    sender_type: line.speaker,
    sender_tenant_member_id: null,
    content: line.text,
    type: 'TEXT',
    payload: {},
    status: null,
    failure_reason: null,
    failure_code: null,
    created_at: line.at,
  }
}

function lineOf(speaker: TestChatMessage['speaker'], text: string, reply?: TestChatReply): Line {
  return { id: crypto.randomUUID(), at: new Date().toISOString(), speaker, text, reply }
}

// The owner writes as a client and Urpi answers as it would on WhatsApp, with the business's knowledge, tools
// and settings, even while it's off. Nothing is saved or sent: a booking or an order is only pretended. The
// conversation lives here, gone on reload or with "Start over"
export function TestChat() {
  const [lines, setLines] = useState<Line[]>([])
  const [draft, setDraft] = useState('')
  const testChat = useTestChat()
  const id = useId()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || testChat.isPending) return
    const conversation = [...lines, lineOf('CLIENT', text)]
    setLines(conversation)
    setDraft('')
    testChat.mutate(conversationToSend(conversation), {
      onSuccess: (reply) => setLines([...conversation, lineOf('AGENT', reply.reply, reply)]),
      // The message comes back to the box, to send again
      onError: (error) => {
        setLines(lines)
        setDraft(text)
        toast.error(error.message)
      },
    })
  }

  function handleStartOver() {
    testChat.reset()
    setLines([])
  }

  return (
    <div className="flex min-h-96 flex-col rounded-lg border">
      <div className="flex items-center gap-2 border-b px-3 py-2">
        <p className="flex-1 text-body-sm text-muted-foreground">{t('Write as a client would. Nothing is saved or sent.')}</p>
        <Button variant="ghost" size="sm" onClick={handleStartOver} disabled={lines.length === 0 || testChat.isPending}>
          <RotateCcwIcon data-icon="inline-start" aria-hidden="true" />
          {t('Start over')}
        </Button>
      </div>
      {/* Reversed, the box starts at its bottom and stays there as bubbles come: the newest, or the dots while
          Urpi writes, is always in view. The list inside keeps the reading order */}
      <div className="flex max-h-128 min-h-0 flex-1 flex-col-reverse overflow-y-auto">
        <ol aria-label={t('Test conversation')} className="flex flex-1 flex-col gap-3 p-4">
          {lines.length === 0 && (
            <li className="m-auto text-center text-body-sm text-muted-foreground">
              {t('Try “Hola, ¿qué precios tienen?” or book something: Urpi uses your real catalog and hours.')}
            </li>
          )}
          {lines.map((line) => (
            <li key={line.id} className="flex flex-col gap-1">
              <ol className="flex flex-col">
                <MessageBubble chatId={TEST_CHAT_ID} message={bubbleOf(line)} />
              </ol>
              {line.reply && <ReplyNotes reply={line.reply} />}
            </li>
          ))}
          {testChat.isPending && (
            <li className="flex flex-col items-end gap-1">
              <span className="flex h-9 items-center rounded-xl rounded-br-sm bg-secondary px-4 text-secondary-foreground">
                <TypingDots />
              </span>
              <span className="px-1 text-caption text-muted-foreground">{t('Urpi is responding')}</span>
            </li>
          )}
        </ol>
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2 border-t p-3">
        <label htmlFor={`${id}-draft`} className="sr-only">
          {t('Message as a client')}
        </label>
        <Input
          id={`${id}-draft`}
          value={draft}
          maxLength={TEST_CHAT_LIMITS.text}
          placeholder={t('Write a message')}
          autoComplete="off"
          onChange={(event) => setDraft(event.target.value)}
        />
        <Button type="submit" size="icon" aria-label={t('Send')} disabled={!draft.trim() || testChat.isPending}>
          <SendIcon aria-hidden="true" />
        </Button>
      </form>
    </div>
  )
}

// Under the agent's bubble: what it did, which a client never sees
function ReplyNotes({ reply }: { reply: TestChatReply }) {
  if (reply.tools.length === 0 && !reply.hands_off) return null
  return (
    <div className="flex flex-col items-end gap-0.5 px-1 text-caption text-muted-foreground">
      {reply.tools.length > 0 && <p>{t('Used: {tools}', { tools: [...new Set(reply.tools)].map(toolLabel).join(', ') })}</p>}
      {reply.hands_off && <p>{t('Here your team would take the chat; Urpi would stop answering it.')}</p>}
    </div>
  )
}
