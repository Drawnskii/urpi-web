import { http } from '@/shared/api'

import type { SavedReply, SavedReplyInput } from '../model/saved-reply'

export const savedReplyApi = {
  // All of the business's, by shortcut
  list: () => http<SavedReply[]>('/saved-replies'),

  // 201. 409 DuplicateSavedReplyError (the shortcut is taken), 422 InvalidSavedReplyError
  add: (input: SavedReplyInput) => http<SavedReply>('/saved-replies', { method: 'POST', body: input }),

  // 404 SavedReplyNotFoundError, and add's refusals
  change: (id: string, input: SavedReplyInput) =>
    http<SavedReply>(`/saved-replies/${id}`, { method: 'PUT', body: input }),

  // 204. 404 SavedReplyNotFoundError
  remove: (id: string) => http<void>(`/saved-replies/${id}`, { method: 'DELETE' }),
}
