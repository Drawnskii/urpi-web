import { queryOptions } from '@tanstack/react-query'

import { isReading } from '../model/knowledge'
import { knowledgeApi } from './knowledge-api'

// How often to look again while something is still catching up: a source being read, search being updated
const POLL_MS = 3000

// The mutations write the cache by these keys: change both together
export const knowledgeKeys = {
  all: ['knowledge'] as const,
  document: () => [...knowledgeKeys.all, 'document'] as const,
  sources: () => [...knowledgeKeys.all, 'sources'] as const,
  proposals: () => [...knowledgeKeys.all, 'proposals'] as const,
}

export const knowledgeQueries = {
  // Not live: the document is read again every few seconds while search catches up with an edit, and after a change
  document: () =>
    queryOptions({
      queryKey: knowledgeKeys.document(),
      queryFn: knowledgeApi.getDocument,
      refetchInterval: (query) => (query.state.data?.chunks_pending_embedding ? POLL_MS : false),
    }),
  // Looked at again every few seconds while any source is being read: the stream has no event for it
  sources: () =>
    queryOptions({
      queryKey: knowledgeKeys.sources(),
      queryFn: knowledgeApi.listSources,
      refetchInterval: (query) => (query.state.data?.some(isReading) ? POLL_MS : false),
    }),
  proposals: () => queryOptions({ queryKey: knowledgeKeys.proposals(), queryFn: knowledgeApi.listProposals }),
}
