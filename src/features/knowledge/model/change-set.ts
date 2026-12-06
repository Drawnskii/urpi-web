import { formatMoney } from '@/shared/lib'

import { clock, DAYS, hoursDraftOf, windowsLabel } from './hours-form'
import {
  DEFAULT_CURRENCY,
  ENTRY_KIND_LABELS,
  ITEM_TYPE_LABELS,
  PROFILE_LABELS,
  PROFILE_FIELDS,
  type CatalogItem,
  type EntryChange,
  type ItemChange,
  type KnowledgeChangeSet,
  type KnowledgeDocument,
  type KnowledgeEntry,
  type ProposedHours,
} from './knowledge'

// One thing a proposal sets: its label, what it is now (none for something new) and what it would become
interface ChangeDetail {
  label: string
  before?: string
  after: string
}

// One row of the review: a profile field, the hours, an item or an entry
export interface ChangeRow {
  op: 'NEW' | 'CHANGE' | 'REMOVE'
  title: string
  details: ChangeDetail[]
}

export interface ChangeReview {
  profile: ChangeRow[]
  hours: ChangeRow[]
  items: ChangeRow[]
  entries: ChangeRow[]
}

const ITEM_FIELD_LABELS: Record<string, string> = {
  name: 'Name',
  category: 'Category',
  description: 'Description',
  price: 'Price',
  unit: 'Sold by',
  duration_minutes: 'Length',
  stock: 'In stock',
  is_available: 'Available',
}

const NONE = 'None'

// A field's value as the member reads it
function itemValue(field: string, value: unknown, currency: string | null): string {
  if (value === null || value === undefined || value === '') {
    return field === 'price' ? 'On request' : field === 'stock' ? 'Not counted' : NONE
  }
  if (field === 'price') return formatMoney(String(value), currency ?? DEFAULT_CURRENCY)
  if (field === 'duration_minutes') return `${value} min`
  if (field === 'is_available') return value ? 'Yes' : 'No'
  return String(value)
}

// The fields of an item a change sets, shown against the item as it is. `currency` is not shown on its own: it goes with
// the price
function itemDetails(change: ItemChange, item: CatalogItem | undefined): ChangeDetail[] {
  const currency = change.currency ?? item?.currency ?? null
  const fields = change.op === 'CREATE' ? Object.keys(ITEM_FIELD_LABELS).filter((field) => field !== 'name') : change.fields
  return fields
    .filter((field) => field in ITEM_FIELD_LABELS && !(change.op === 'CREATE' && change[field as keyof ItemChange] == null))
    .map((field) => ({
      label: ITEM_FIELD_LABELS[field],
      before: change.op === 'UPDATE' && item ? itemValue(field, item[field as keyof CatalogItem], item.currency) : undefined,
      after: itemValue(field, change[field as keyof ItemChange], currency),
    }))
}

function itemRow(change: ItemChange, document: KnowledgeDocument): ChangeRow {
  const item = [...document.products, ...document.services].find((kept) => kept.id === change.item_id)
  const name = change.name ?? item?.name ?? 'An item that is no longer there'
  if (change.op === 'CREATE') {
    return { op: 'NEW', title: `${ITEM_TYPE_LABELS[change.type ?? 'PRODUCT']}: ${name}`, details: itemDetails(change, item) }
  }
  if (change.op === 'DELETE') return { op: 'REMOVE', title: name, details: [] }
  // A rename shows as the name's change; the title is the name it has now
  return { op: 'CHANGE', title: item?.name ?? name, details: itemDetails(change, item) }
}

function entryRow(change: EntryChange, entries: KnowledgeEntry[]): ChangeRow {
  const entry = entries.find((kept) => kept.id === change.entry_id)
  const title = change.op === 'UPDATE' ? (entry?.topic ?? change.topic ?? 'An entry that is no longer there') : (change.topic ?? entry?.topic ?? '')
  if (change.op === 'DELETE') return { op: 'REMOVE', title, details: [] }
  const details: ChangeDetail[] = []
  if (change.kind && change.kind !== entry?.kind) {
    details.push({ label: 'Kind', before: entry && ENTRY_KIND_LABELS[entry.kind], after: ENTRY_KIND_LABELS[change.kind] })
  }
  if (change.op === 'UPDATE' && change.topic && change.topic !== entry?.topic) {
    details.push({ label: 'Topic', before: entry?.topic, after: change.topic })
  }
  if (change.content !== undefined && change.content !== entry?.content) {
    details.push({ label: 'Answer', before: change.op === 'UPDATE' ? entry?.content : undefined, after: change.content })
  }
  return { op: change.op === 'CREATE' ? 'NEW' : 'CHANGE', title, details }
}

// The days whose hours the proposal changes, against the week as it is: the hours are always set whole
function hoursRows(proposed: ProposedHours | null, document: KnowledgeDocument): ChangeRow[] {
  if (proposed === null) return []
  const now = hoursDraftOf(document.weekly_hours)
  const next = hoursDraftOf(proposed.map((window) => ({ ...window, start: clock(window.start), end: clock(window.end) })))
  const details = DAYS.flatMap(({ day, name }) =>
    windowsLabel(now[day]) === windowsLabel(next[day])
      ? []
      : [{ label: name, before: windowsLabel(now[day]), after: windowsLabel(next[day]) }],
  )
  return details.length > 0 ? [{ op: 'CHANGE', title: 'The week', details }] : []
}

// What a proposal would do, against the document as it is now, for the owner to review. The proposal names an item or
// an entry by its id: the document gives its name and what it holds
export function reviewOf(changeSet: Pick<KnowledgeChangeSet, 'changes'>, document: KnowledgeDocument): ChangeReview {
  const { changes } = changeSet
  return {
    profile: PROFILE_FIELDS.filter((field) => field in changes.profile).map((field) => ({
      op: 'CHANGE' as const,
      title: PROFILE_LABELS[field],
      details: [{ label: PROFILE_LABELS[field], before: document.profile[field] ?? NONE, after: changes.profile[field] ?? NONE }],
    })),
    hours: hoursRows(changes.weekly_hours, document),
    items: changes.items.map((change) => itemRow(change, document)),
    entries: changes.entries.map((change) => entryRow(change, document.entries)),
  }
}
