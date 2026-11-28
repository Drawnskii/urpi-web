import type { InfiniteData, QueryClient } from '@tanstack/react-query'

import type { Chat, ChatPage, ChatStatus, Message, MessagePage } from '../model/chat'
import { chatKeys } from './chat-queries'

// Cache patches for the queries in chat-queries.ts: no React, no network

type Messages = InfiniteData<MessagePage> | undefined
type Chats = InfiniteData<ChatPage> | undefined

// Newest first, like the API: by created_at, then id (UUIDv7 ids sort by creation time).
// Date.parse, not string order: the server and an optimistic message format times differently
function newestFirst(a: Message, b: Message) {
  const byTime = Date.parse(b.created_at) - Date.parse(a.created_at)
  if (byTime !== 0) return byTime
  return a.id < b.id ? 1 : a.id > b.id ? -1 : 0
}

// Any pushed message, live or replayed: replaced where it is; else inserted in order in the
// newest page; else skipped, when it's older than everything in the newest page and older
// pages exist (it belongs to a page the user never scrolled to: it shows up when they do)
export function upsertMessage(data: Messages, message: Message): Messages {
  if (!data) return data // chat not open: it loads fresh when opened

  let isFound = false
  const pages = data.pages.map((page) => ({
    ...page,
    messages: page.messages.map((current) => {
      if (current.id !== message.id) return current
      isFound = true
      return message
    }),
  }))
  if (isFound) return { ...data, pages }

  const [newest, ...older] = pages
  const oldestShown = newest.messages.at(-1)
  if (oldestShown && newestFirst(message, oldestShown) > 0 && newest.next_before_id !== null) {
    return data // older than this page, and more pages exist
  }
  return { ...data, pages: [{ ...newest, messages: [...newest.messages, message].sort(newestFirst) }, ...older] }
}

// Removes a message by id (the optimistic one, once the saved one exists or the POST failed)
export function removeMessage(data: Messages, id: string): Messages {
  if (!data) return data
  return {
    ...data,
    pages: data.pages.map((page) => ({ ...page, messages: page.messages.filter((message) => message.id !== id) })),
  }
}

// Whether the list knows the chat's client by name: until it does, a client message refetches
// the list, since the name arrives with the client's messages and events don't carry it
export function chatHasClientName(data: Chats, chatId: string): boolean {
  if (!data) return false
  return Boolean(findChat(data, chatId)?.client_name)
}

function findChat(data: NonNullable<Chats>, chatId: string) {
  return data.pages.flatMap((page) => page.chats).find((current) => current.id === chatId)
}

function patchChat(data: NonNullable<Chats>, chatId: string, patch: (chat: Chat) => Chat): NonNullable<Chats> {
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      chats: page.chats.map((current) => (current.id === chatId ? patch(current) : current)),
    })),
  }
}

// A pushed message on the chat list. undefined when the chat isn't loaded (a new chat, whose Chat
// the event doesn't carry). Otherwise, by how it compares with the chat's last message:
// - the same message (its ticks changed): replaced, nothing moves
// - newer: it becomes the last message, the chat moves to the top, +1 unread if the client wrote it
// - older, or already counted (the server replays an overlap after reconnecting): no change.
//   This is what keeps a replayed message.created from counting twice
export function applyMessageToChats(data: Chats, chatId: string, message: Message): Chats {
  if (!data) return data
  const chat = findChat(data, chatId)
  if (!chat) return undefined

  const last = chat.last_message
  if (last?.id === message.id) return patchChat(data, chatId, (current) => ({ ...current, last_message: message }))
  if (last && newestFirst(message, last) > 0) return data

  const updated = patchChat(data, chatId, (current) => ({
    ...current,
    last_message: message,
    unread_count: current.unread_count + (message.sender_type === 'CLIENT' ? 1 : 0),
  }))
  return moveChatToTop(updated, chatId)
}

// A member named the chat (null: removed the name). Nothing moves: the list's order is activity
export function setChatTitle(data: Chats, chatId: string, title: string | null): Chats {
  if (!data || !findChat(data, chatId)) return data
  return patchChat(data, chatId, (current) => ({ ...current, title }))
}

// The server's chat (closed, for one), where it is. Nothing moves: closing isn't activity
export function replaceChat(data: Chats, chat: Chat): Chats {
  if (!data || !findChat(data, chat.id)) return data
  return patchChat(data, chat.id, () => chat)
}

// The status on screen: the chat's own query, else its list row. undefined: shown nowhere
export function getChatStatus(queryClient: QueryClient, chatId: string): ChatStatus | undefined {
  const list = queryClient.getQueryData<InfiniteData<ChatPage>>(chatKeys.list())
  const chat = queryClient.getQueryData<Chat>(chatKeys.detail(chatId)) ?? (list && findChat(list, chatId))
  return chat?.status
}

// Who answers the chat changed. Only its status: the list may hold a newer last message than
// whatever said so
export function setChatStatus(queryClient: QueryClient, chatId: string, status: ChatStatus) {
  queryClient.setQueryData<Chat>(chatKeys.detail(chatId), (chat) => chat && { ...chat, status })
  queryClient.setQueryData<InfiniteData<ChatPage>>(
    chatKeys.list(),
    (data) => data && patchChat(data, chatId, (chat) => ({ ...chat, status })),
  )
}

// chat.read: a member read the chat; the count is the server's, as of the push
export function setUnreadCount(data: Chats, chatId: string, unreadCount: number): Chats {
  if (!data || !findChat(data, chatId)) return data
  return patchChat(data, chatId, (current) => ({ ...current, unread_count: unreadCount }))
}

// The chat moves to the top of the list. undefined when the chat isn't loaded: a new chat,
// whose Chat the event doesn't carry, so the caller refetches the list
export function moveChatToTop(data: Chats, chatId: string): Chats {
  if (!data) return data
  const chat = findChat(data, chatId)
  if (!chat) return undefined

  const pages = data.pages.map((page) => ({ ...page, chats: page.chats.filter((current) => current.id !== chatId) }))
  const [first, ...rest] = pages
  return { ...data, pages: [{ ...first, chats: [chat, ...first.chats] }, ...rest] }
}
