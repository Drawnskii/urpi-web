import { useState } from 'react'

import { useAddMessage } from '../api/chat-mutations'
import type { WrittenType } from '../model/chat'

// A reply or a note being written, and its sending. Held by the composer, so the text outlives its
// box (the other kind's turn, a window that closes) and comes back if the send fails
export function useDraft(chatId: string, type: WrittenType) {
  const [content, setContent] = useState('')
  const addMessage = useAddMessage(chatId, type)

  function send() {
    if (!content.trim()) return
    // The message shows at once (optimistic); if the send fails, it's removed and the text comes back
    addMessage.mutate({ content }, { onError: () => setContent(content) })
    setContent('')
  }

  return { content, setContent, send, error: addMessage.error }
}

export type Draft = ReturnType<typeof useDraft>
