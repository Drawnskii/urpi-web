import { http } from '@/shared/api'

import type { AddClientInput, Client, ClientNameInput, ClientProfileInput } from '../model/client'

export const clientApi = {
  // By name, then id. search: part of a name or number, ignoring case and accents; tag: one of their tags
  find: (params?: { search?: string; tag?: string; limit?: number; offset?: number }) =>
    http<Client[]>('/clients', { params }),

  // Every tag the clients have, once each, alphabetically
  listTags: () => http<string[]>('/clients/tags'),

  // 404 ClientNotFoundError
  get: (clientId: string) => http<Client>(`/clients/${clientId}`),

  // 201: a client with the source MANUAL. 409 DuplicateClientError (a client's number already), 422
  // InvalidClientError (not an E.164 number, a name too long)
  add: (input: AddClientInput) => http<Client>('/clients', { method: 'POST', body: input }),

  // The name a member knows them by. 404 ClientNotFoundError, 422 InvalidClientError (a blank first name, a name too long)
  rename: (clientId: string, input: ClientNameInput) =>
    http<Client>(`/clients/${clientId}/name`, { method: 'PUT', body: input }),

  // Tags and notes replaced whole. 404 ClientNotFoundError, 422 InvalidClientError (a blank or long tag, more than 20,
  // notes too long)
  changeProfile: (clientId: string, input: ClientProfileInput) =>
    http<Client>(`/clients/${clientId}/profile`, { method: 'PUT', body: input }),
}
