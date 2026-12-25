import { toast } from 'sonner'

import { t } from '@/shared/i18n'

import { useSetAgentAnswers } from '../api/chat-mutations'
import { chatDisplayName, type Chat } from '../model/chat'
import { AGENT_NAME } from '../model/message-author'

// Returns what turns the agent on or off for a chat, and says so in a toast with Undo. The toast
// outlives the composer (the member may open another chat meanwhile), so it names the chat. One
// toast per chat: a newer change replaces it, so an old Undo is never left to press
export function useAgentSwitch(chat: Chat) {
  // mutateAsync, not mutate's callbacks: those are dropped once the component is gone
  const { mutateAsync, isPending } = useSetAgentAnswers(chat.id)
  const id = `agent-answers-${chat.id}`
  const name = chatDisplayName(chat)

  // Each toast sets description and action, even to undefined: an update keeps what it doesn't set
  async function save(answers: boolean, canUndo: boolean) {
    const state = answers ? 'on' : 'off'
    try {
      const saved = await mutateAsync(answers)
      if (saved.status === 'CLOSED') {
        toast.dismiss(id) // a teammate closed it meanwhile: the composer says so
        return
      }
      toast.success(`${AGENT_NAME} is ${state} for ${name}`, {
        id,
        description: answers ? t('It answers the client\'s next message.') : t('Your team answers this chat.'),
        action: canUndo
          ? {
              label: t('Undo'),
              onClick: (event) => {
                event.preventDefault() // the toast stays, and the undone state replaces it
                void save(!answers, false)
              },
            }
          : undefined,
      })
    } catch (error) {
      const failed = answers ? t('Couldn’t turn {AGENT_NAME} on for {name}', { AGENT_NAME, name }) : t('Couldn’t turn {AGENT_NAME} off for {name}', { AGENT_NAME, name })
      toast.error(failed, {
        id,
        description: error instanceof Error ? error.message : undefined,
        action: undefined,
      })
    }
  }

  // Ignored while the last change is being saved
  return (answers: boolean) => {
    if (!isPending) void save(answers, true)
  }
}
