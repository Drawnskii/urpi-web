import {
  ENTRY_CONTENT_MAX_LENGTH,
  ENTRY_TOPIC_MAX_LENGTH,
  type AddEntryInput,
  type ChangeEntryInput,
  type KnowledgeEntry,
} from './knowledge'

export type EntryErrors = Partial<Record<keyof AddEntryInput, string>>

export const emptyEntry: AddEntryInput = { kind: 'FAQ', topic: '', content: '' }

export function entryInputOf(entry: KnowledgeEntry): AddEntryInput {
  return { kind: entry.kind, topic: entry.topic, content: entry.content }
}

// What's missing or too long before saving
export function checkEntry({ topic, content }: AddEntryInput): EntryErrors {
  const errors: EntryErrors = {}
  if (!topic.trim()) errors.topic = 'Required'
  else if (topic.trim().length > ENTRY_TOPIC_MAX_LENGTH) errors.topic = `At most ${ENTRY_TOPIC_MAX_LENGTH} characters`
  if (!content.trim()) errors.content = 'Required'
  else if (content.trim().length > ENTRY_CONTENT_MAX_LENGTH) {
    errors.content = `At most ${ENTRY_CONTENT_MAX_LENGTH.toLocaleString()} characters`
  }
  return errors
}

// Only what changed, trimmed; none: nothing to send
export function entryChanges(entry: KnowledgeEntry, input: AddEntryInput): ChangeEntryInput | undefined {
  const changes: ChangeEntryInput = {}
  if (input.kind !== entry.kind) changes.kind = input.kind
  if (input.topic.trim() !== entry.topic) changes.topic = input.topic.trim()
  if (input.content.trim() !== entry.content) changes.content = input.content.trim()
  return Object.keys(changes).length > 0 ? changes : undefined
}
