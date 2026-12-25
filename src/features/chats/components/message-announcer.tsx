import { useState } from 'react'

import type { Message } from '../model/chat'
import { messageAuthor, messageLine, type Team } from '../model/message-author'

interface MessageAnnouncerProps {
  message: Message | undefined // the chat's newest
  team: Team
}

// Reads a message to screen readers as it arrives in the chat on screen: not the one it opened with, nor the
// member's own. Another chat mounts its conversation anew, so it starts over
export function MessageAnnouncer({ message, team }: MessageAnnouncerProps) {
  const [openedWith] = useState(message?.id)
  const isNews = message && message.id !== openedWith && messageAuthor(message, team).kind !== 'self'

  return <output className="sr-only">{isNews && messageLine(message, team)}</output>
}
