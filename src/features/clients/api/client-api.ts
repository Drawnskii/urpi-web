import { http } from '@/shared/api'

import type { AddClientInput, Client } from '../model/client'

export const clientApi = {
  // By name, then id. search: part of a name or number, ignoring case and accents; tag: one of their tags
  find: (params?: { search?: string; tag?: string; limit?: number; offset?: number }) =>
    http<Client[]>('/clients', { params }),

  // Every tag the clients have, once each, alphabetically
  listTags: () => http<string[]>('/clients/tags'),

  // 201: a client with the source MANUAL. 409 DuplicateClientError (a client's number already), 422
  // InvalidClientError (not an E.164 number, a name too long)
  add: (input: AddClientInput) => http<Client>('/clients', { method: 'POST', body: input }),
}
