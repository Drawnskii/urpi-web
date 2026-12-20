import { useMutation, useQueryClient } from '@tanstack/react-query'

import { bookingKeys } from '@/features/bookings'
import { classesKeys } from '@/features/classes'
import { tenantKeys } from '@/features/tenants'

import type { CatalogItem, KnowledgeDocument } from '../model/knowledge'
import { knowledgeApi } from './knowledge-api'
import { knowledgeKeys } from './knowledge-queries'

// An edit writes what the backend answered into the document at once, then reads the document again: the backend orders
// it and counts what search still has to catch up with (the "Updating search" badge)
function useWriteDocument() {
  const queryClient = useQueryClient()
  return (update: (document: KnowledgeDocument) => KnowledgeDocument) => {
    queryClient.setQueryData<KnowledgeDocument>(knowledgeKeys.document(), (document) => document && update(document))
    return queryClient.invalidateQueries({ queryKey: knowledgeKeys.document() })
  }
}

// The item's list: products and services are kept apart
const listOf = (item: Pick<CatalogItem, 'type'>) => (item.type === 'PRODUCT' ? 'products' : 'services')

// What a read source brings: the document changes (a first import applies itself) or a proposal appears
export function useRefreshKnowledge() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: knowledgeKeys.document() }),
      queryClient.invalidateQueries({ queryKey: knowledgeKeys.proposals() }),
    ])
}

export function useUploadFile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: knowledgeApi.uploadFile,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: knowledgeKeys.sources() }),
  })
}

export function useAddText() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: knowledgeApi.addText,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: knowledgeKeys.sources() }),
  })
}

// Applying writes into the document; both leave the list of proposals. Someone else deciding it first (409) leaves it
// too: the lists are read again either way. One that set up the business (its type, modules or classes) also changes
// what the menu offers and what the classes page shows
export function useDecideChangeSet() {
  const queryClient = useQueryClient()
  const refresh = useRefreshKnowledge()
  return useMutation({
    mutationFn: ({ changeSetId, decision }: { changeSetId: string; decision: 'apply' | 'discard'; setsUpBusiness: boolean }) =>
      decision === 'apply' ? knowledgeApi.applyChangeSet(changeSetId) : knowledgeApi.discardChangeSet(changeSetId),
    onSuccess: (_changeSet, { decision, setsUpBusiness }) => {
      if (decision === 'apply' && setsUpBusiness) {
        void queryClient.invalidateQueries({ queryKey: tenantKeys.all })
        void queryClient.invalidateQueries({ queryKey: classesKeys.all })
      }
    },
    onSettled: refresh,
  })
}

export function useChangeProfile() {
  const write = useWriteDocument()
  return useMutation({
    mutationFn: knowledgeApi.changeProfile,
    onSuccess: (profile) => write((document) => ({ ...document, profile })),
  })
}

// The calendar shades the hours and offers its free times from them: it reads them again
export function useReplaceHours() {
  const write = useWriteDocument()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: knowledgeApi.replaceHours,
    onSuccess: (hours) => {
      void queryClient.invalidateQueries({ queryKey: bookingKeys.all })
      return write((document) => ({ ...document, weekly_hours: hours }))
    },
  })
}

export function useAddItem() {
  const write = useWriteDocument()
  return useMutation({
    mutationFn: knowledgeApi.addItem,
    onSuccess: (item) =>
      write((document) => ({ ...document, [listOf(item)]: [...document[listOf(item)], item] })),
  })
}

export function useChangeItem() {
  const write = useWriteDocument()
  return useMutation({
    mutationFn: ({ itemId, input }: { itemId: string; input: Parameters<typeof knowledgeApi.changeItem>[1] }) =>
      knowledgeApi.changeItem(itemId, input),
    onSuccess: (item) =>
      write((document) => ({
        ...document,
        [listOf(item)]: document[listOf(item)].map((kept) => (kept.id === item.id ? item : kept)),
      })),
  })
}

export function useRemoveItem() {
  const write = useWriteDocument()
  return useMutation({
    mutationFn: (item: CatalogItem) => knowledgeApi.removeItem(item.id),
    onSuccess: (_, item) =>
      write((document) => ({ ...document, [listOf(item)]: document[listOf(item)].filter((kept) => kept.id !== item.id) })),
  })
}

export function useAddEntry() {
  const write = useWriteDocument()
  return useMutation({
    mutationFn: knowledgeApi.addEntry,
    onSuccess: (entry) => write((document) => ({ ...document, entries: [...document.entries, entry] })),
  })
}

export function useChangeEntry() {
  const write = useWriteDocument()
  return useMutation({
    mutationFn: ({ entryId, input }: { entryId: string; input: Parameters<typeof knowledgeApi.changeEntry>[1] }) =>
      knowledgeApi.changeEntry(entryId, input),
    onSuccess: (entry) =>
      write((document) => ({
        ...document,
        entries: document.entries.map((kept) => (kept.id === entry.id ? entry : kept)),
      })),
  })
}

export function useRemoveEntry() {
  const write = useWriteDocument()
  return useMutation({
    mutationFn: (entryId: string) => knowledgeApi.removeEntry(entryId),
    onSuccess: (_, entryId) =>
      write((document) => ({ ...document, entries: document.entries.filter((kept) => kept.id !== entryId) })),
  })
}
