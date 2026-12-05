import { http } from '@/shared/api'

import type {
  AddAttachmentInput,
  AddAttachmentUploadInput,
  AddMessageInput,
  AttachmentUpload,
  Chat,
  ChatPage,
  MediaLink,
  Message,
  MessagePage,
  RenameChatInput,
  SendTemplateInput,
} from '../model/chat'

export const chatApi = {
  // latest_per_client: the inbox, one row per client (its newest chat). client_ids: only those clients' chats (one's:
  // its history), at most a page's (422 TooManyClientsError); with latest_per_client, each one's newest
  list: (params?: {
    limit?: number
    after_updated_at?: string
    after_id?: string
    client_ids?: string[]
    latest_per_client?: boolean
  }) => http<ChatPage>('/chats', { params }),

  // One chat as the list shows it: a client's current one or a closed one
  get: (chatId: string) => http<Chat>(`/chats/${chatId}`),

  // Nobody answers it any more; the client's next message opens a new chat. Returns the closed chat
  close: (chatId: string) => http<Chat>(`/chats/${chatId}/close`, { method: 'POST' }),

  // Who answers: handOff gives it to the team (HANDED_OFF), resumeAgent back to the agent (ACTIVE).
  // Both return the chat; a closed one stays CLOSED
  handOff: (chatId: string) => http<Chat>(`/chats/${chatId}/handoff`, { method: 'POST' }),
  resumeAgent: (chatId: string) => http<Chat>(`/chats/${chatId}/resume`, { method: 'POST' }),

  // A member's name for the chat (null removes it); returns the chat as the list shows it
  rename: (chatId: string, input: RenameChatInput) =>
    http<Chat>(`/chats/${chatId}`, { method: 'PATCH', body: input }),

  listMessages: (chatId: string, params?: { limit?: number; before_created_at?: string; before_id?: string }) =>
    http<MessagePage>(`/chats/${chatId}/messages`, { params }),

  // 201: the message is PENDING; the backend's send worker delivers it. 409 ChatClosedError on a closed chat
  addMessage: (chatId: string, input: AddMessageInput) =>
    http<Message>(`/chats/${chatId}/messages`, { method: 'POST', body: input }),

  // 201: a note only the team sees, never sent. Any chat takes one, closed ones too
  addNote: (chatId: string, input: AddMessageInput) =>
    http<Message>(`/chats/${chatId}/notes`, { method: 'POST', body: input }),

  // A signed URL to upload one file to. 409 ChatClosedError or ServiceWindowClosedError, 422
  // AttachmentNotAllowedError (another type, or too large)
  addAttachmentUpload: (chatId: string, input: AddAttachmentUploadInput) =>
    http<AttachmentUpload>(`/chats/${chatId}/attachments/uploads`, { method: 'POST', body: input }),

  // 201: the uploaded file as a PENDING message. 404 AttachmentNotFoundError (nothing was uploaded,
  // or over an hour ago), 422 AttachmentNotAllowedError (an image WhatsApp doesn't take), 503
  // MediaStorageError, and addMessage's refusals
  addAttachment: (chatId: string, input: AddAttachmentInput) =>
    http<Message>(`/chats/${chatId}/attachments`, { method: 'POST', body: input }),

  // 201: an approved template, PENDING like a message; it goes inside the service window or not.
  // 404 TemplateNotFoundError, 409 TemplateNotApprovedError or ChatClosedError, 422 refused values
  sendTemplate: (chatId: string, input: SendTemplateInput) =>
    http<Message>(`/chats/${chatId}/templates`, { method: 'POST', body: input }),

  // A failed text goes back to PENDING. 409 MessageNotRetryableError (it may have been sent, or it
  // isn't failed any more), ServiceWindowClosedError or ChatClosedError
  retryMessage: (chatId: string, messageId: string) =>
    http<Message>(`/chats/${chatId}/messages/${messageId}/retry`, { method: 'POST' }),

  // A signed link to a READY file, valid a few minutes. 409 MediaNotReadyError before READY
  getMedia: (chatId: string, messageId: string) =>
    http<MediaLink>(`/chats/${chatId}/messages/${messageId}/media`),

  // 204: WhatsApp's blue ticks on the client's latest message (marks every earlier one too)
  markRead: (chatId: string) => http<void>(`/chats/${chatId}/read`, { method: 'POST' }),

  // 204: the client sees "typing…" for about 25 s; also marks their messages read
  showTyping: (chatId: string) => http<void>(`/chats/${chatId}/typing`, { method: 'POST' }),
}
