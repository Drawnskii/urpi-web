import { describe, expect, it } from 'vitest'

import { conversationToSend, TEST_CHAT_LIMITS, type TestChatMessage } from '@/features/agent/model/test-chat'

const client = (text: string): TestChatMessage => ({ speaker: 'CLIENT', text })
const agent = (text: string): TestChatMessage => ({ speaker: 'AGENT', text })

describe('the test conversation sent', () => {
  it('is the whole conversation while it fits', () => {
    const conversation = [client('hola'), agent('¡Hola!'), client('¿precios?')]

    expect(conversationToSend(conversation)).toEqual(conversation)
  })

  it('keeps the newest messages that fit, starting with a client’s', () => {
    const conversation = Array.from({ length: 30 }, (_, i) => [client(`c${i}`), agent(`a${i}`)]).flat()
    conversation.push(client('last'))

    const sent = conversationToSend(conversation)

    expect(sent.length).toBeLessThanOrEqual(TEST_CHAT_LIMITS.messages)
    expect(sent[0].speaker).toBe('CLIENT')
    expect(sent.at(-1)).toEqual(client('last'))
  })
})
