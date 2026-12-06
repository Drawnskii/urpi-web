import { describe, expect, it } from 'vitest'

import { checkEntry, emptyEntry, entryChanges, entryInputOf } from '@/features/knowledge/model/entry-form'
import type { KnowledgeEntry } from '@/features/knowledge/model/knowledge'

const entry: KnowledgeEntry = {
  id: 'e1',
  kind: 'FAQ',
  topic: 'Do you deliver?',
  content: 'Sí, en el norte.',
  position: 0,
  updated_at: '2026-12-05T10:00:00Z',
}

describe('the entry form', () => {
  it('starts as a question with nothing in it', () => {
    expect(emptyEntry).toEqual({ kind: 'FAQ', topic: '', content: '' })
  })

  it('needs a topic and what to say, of the backend’s length', () => {
    expect(checkEntry({ kind: 'FAQ', topic: ' ', content: '' })).toEqual({ topic: 'Required', content: 'Required' })
    expect(checkEntry({ kind: 'POLICY', topic: 'x'.repeat(201), content: 'y'.repeat(20_001) })).toEqual({
      topic: 'At most 200 characters',
      content: expect.stringMatching(/^At most 20.000 characters$|^At most 20,000 characters$/),
    })
    expect(checkEntry(entryInputOf(entry))).toEqual({})
  })

  it('sends only what changed, trimmed, and nothing when nothing did', () => {
    const input = entryInputOf(entry)

    expect(entryChanges(entry, input)).toBeUndefined()
    expect(entryChanges(entry, { ...input, topic: ' Do you deliver? ' })).toBeUndefined()
    expect(entryChanges(entry, { ...input, kind: 'POLICY', content: ' No. ' })).toEqual({ kind: 'POLICY', content: 'No.' })
  })
})
