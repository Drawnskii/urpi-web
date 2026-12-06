// Mirrors TestChatIn / TestChatReplyOut (POST /agent/test-chat). The page keeps the conversation: the backend
// saves nothing

export interface TestChatMessage {
  speaker: 'CLIENT' | 'AGENT'
  text: string
}

export interface TestChatReply {
  reply: string
  tools: string[] // the ones it called, in order
  hands_off: boolean // a person would take the chat now
}

// Limits copied from the backend (TestChatIn): what the conversation sent may hold
export const TEST_CHAT_LIMITS = { messages: 40, text: 2000 } as const

// What goes to the backend: the newest messages that fit, starting with a client's (a reply alone means nothing),
// each only its speaker and text
export function conversationToSend(messages: TestChatMessage[]): TestChatMessage[] {
  const recent = messages.slice(-TEST_CHAT_LIMITS.messages)
  const start = recent.findIndex((message) => message.speaker === 'CLIENT')
  return start < 0 ? [] : recent.slice(start).map(({ speaker, text }) => ({ speaker, text }))
}
