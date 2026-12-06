import { http } from '@/shared/api'

import type {
  AddEntryInput,
  AddItemInput,
  BusinessProfile,
  CatalogItem,
  ChangeEntryInput,
  ChangeItemInput,
  KnowledgeChangeSet,
  KnowledgeDocument,
  KnowledgeEntry,
  KnowledgeSource,
  OpeningWindow,
  ProfileField,
} from '../model/knowledge'

export const knowledgeApi = {
  // Everything the business told Urpi, grouped like a document. Any member reads it
  getDocument: () => http<KnowledgeDocument>('/knowledge/document'),

  // Uploads and texts, newest first
  listSources: () => http<KnowledgeSource[]>('/knowledge/sources'),

  // 202: read in the background. 409 DuplicateKnowledgeSourceError (the same file again); 422 UnsupportedFileTypeError,
  // FileTooLargeError. 403 MissingPermissionError (MANAGE_AGENT, for every write below)
  uploadFile: (input: { file: File; title: string; replacesCatalog: boolean }) => {
    const form = new FormData()
    form.set('file', input.file)
    form.set('title', input.title)
    form.set('replaces_catalog', String(input.replacesCatalog))
    return http<KnowledgeSource>('/knowledge/sources', { method: 'POST', body: form })
  },

  // 202. 409 DuplicateKnowledgeSourceError
  addText: (input: { title: string; text: string; replacesCatalog: boolean }) =>
    http<KnowledgeSource>('/knowledge/sources/text', {
      method: 'POST',
      body: { title: input.title, text: input.text, replaces_catalog: input.replacesCatalog },
    }),

  // The proposals waiting for the owner, newest first
  listProposals: () => http<KnowledgeChangeSet[]>('/knowledge/change-sets', { params: { status: 'PROPOSED' } }),

  // Both: 404 KnowledgeChangeSetNotFoundError; 409 ChangeSetAlreadyDecidedError (someone decided it first)
  applyChangeSet: (changeSetId: string) =>
    http<KnowledgeChangeSet>(`/knowledge/change-sets/${changeSetId}/apply`, { method: 'POST' }),
  discardChangeSet: (changeSetId: string) =>
    http<KnowledgeChangeSet>(`/knowledge/change-sets/${changeSetId}/discard`, { method: 'POST' }),

  // Only the fields sent change; null or blank clears one. 422 InvalidBusinessProfileError
  changeProfile: (values: Partial<Record<ProfileField, string | null>>) =>
    http<BusinessProfile>('/knowledge/profile', { method: 'PATCH', body: values }),

  // The whole week: every window of every day (an overnight window is two). 422 InvalidBusinessProfileError (a window
  // that ends before it starts, or overlaps another)
  replaceHours: (windows: OpeningWindow[]) =>
    http<OpeningWindow[]>('/knowledge/hours', { method: 'PUT', body: { windows } }),

  // 201. 409 DuplicateCatalogItemError (another of the type has that name); 422 InvalidCatalogItemError
  addItem: (input: AddItemInput) => http<CatalogItem>('/catalog/items', { method: 'POST', body: input }),

  // Price, stock and availability cost no embedding. 404 CatalogItemNotFoundError; 409 DuplicateCatalogItemError
  changeItem: (itemId: string, input: ChangeItemInput) =>
    http<CatalogItem>(`/catalog/items/${itemId}`, { method: 'PATCH', body: input }),

  // 204. A removed one stays in the history of the orders that had it
  removeItem: (itemId: string) => http<void>(`/catalog/items/${itemId}`, { method: 'DELETE' }),

  // 201. 409 DuplicateKnowledgeEntryError (another has that topic); 422 InvalidKnowledgeEntryError
  addEntry: (input: AddEntryInput) => http<KnowledgeEntry>('/knowledge/entries', { method: 'POST', body: input }),

  changeEntry: (entryId: string, input: ChangeEntryInput) =>
    http<KnowledgeEntry>(`/knowledge/entries/${entryId}`, { method: 'PATCH', body: input }),

  removeEntry: (entryId: string) => http<void>(`/knowledge/entries/${entryId}`, { method: 'DELETE' }),
}
