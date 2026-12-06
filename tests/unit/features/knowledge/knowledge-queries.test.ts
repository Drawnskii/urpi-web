import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it } from 'vitest'

import { knowledgeKeys, knowledgeQueries } from '@/features/knowledge/api/knowledge-queries'
import type { KnowledgeDocument, KnowledgeSource } from '@/features/knowledge/model/knowledge'

// What refetchInterval is told about a query: the data it holds
function intervalOf(options: { refetchInterval?: unknown }, data: unknown) {
  const queryClient = new QueryClient()
  const query = queryClient.getQueryCache().build(queryClient, { queryKey: ['x', data], queryFn: () => data })
  query.setData(data)
  return (options.refetchInterval as (query: unknown) => number | false)(query)
}

describe('knowledgeQueries', () => {
  it('reads the document again while search catches up with an edit, and not otherwise', () => {
    const behind = { chunks_pending_embedding: 2 } as KnowledgeDocument
    const done = { chunks_pending_embedding: 0 } as KnowledgeDocument

    expect(intervalOf(knowledgeQueries.document(), behind)).toBe(3000)
    expect(intervalOf(knowledgeQueries.document(), done)).toBe(false)
  })

  it('reads the sources again while any is being read, and not otherwise', () => {
    const source = (status: KnowledgeSource['status']) => ({ status }) as KnowledgeSource

    expect(intervalOf(knowledgeQueries.sources(), [source('EXTRACTED'), source('PENDING')])).toBe(3000)
    expect(intervalOf(knowledgeQueries.sources(), [source('EXTRACTING')])).toBe(3000)
    expect(intervalOf(knowledgeQueries.sources(), [source('EXTRACTED'), source('FAILED')])).toBe(false)
    expect(intervalOf(knowledgeQueries.sources(), [])).toBe(false)
  })

  it('keeps its keys under one prefix', () => {
    expect([knowledgeKeys.document(), knowledgeKeys.sources(), knowledgeKeys.proposals()].every((key) => key[0] === 'knowledge')).toBe(true)
  })
})
