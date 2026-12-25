import { BUSINESS_MODULES, BUSINESS_TYPES } from '@/features/tenants'
import { t } from '@/shared/i18n'
import { formatMoney, timeLabel, windowsLabel } from '@/shared/lib'

import { DAYS, hoursDraftOf } from './hours-form'
import {
  DEFAULT_CURRENCY,
  ENTRY_KIND_LABELS,
  ITEM_TYPE_LABELS,
  PROFILE_LABELS,
  PROFILE_FIELDS,
  type BusinessProposal,
  type CatalogItem,
  type ClassChange,
  type PaymentHoursChange,
  type PaymentMethodChange,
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
  op: 'NEW' | 'CHANGE' | 'REMOVE' | 'OFF'
  title: string
  details: ChangeDetail[]
}

export interface ChangeReview {
  business: ChangeRow[]
  profile: ChangeRow[]
  hours: ChangeRow[]
  classes: ChangeRow[]
  payments: ChangeRow[]
  items: ChangeRow[]
  entries: ChangeRow[]
}

const ITEM_FIELD_LABELS: Record<string, string> = {
  name: t('Name'),
  category: t('Category'),
  description: t('Description'),
  price: t('Price'),
  unit: t('Sold by'),
  duration_minutes: t('Length'),
  stock: t('In stock'),
  is_available: t('Available'),
}

const NONE = t('None')

// A field's value as the member reads it
function itemValue(field: string, value: unknown, currency: string | null): string {
  if (value === null || value === undefined || value === '') {
    return field === 'price' ? t('On request') : field === 'stock' ? t('Not counted') : NONE
  }
  if (field === 'price') return formatMoney(String(value), currency ?? DEFAULT_CURRENCY)
  if (field === 'duration_minutes') return `${value} min`
  if (field === 'is_available') return value ? t('Yes') : t('No')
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
  const name = change.name ?? item?.name ?? t('An item that is no longer there')
  if (change.op === 'CREATE') {
    return { op: 'NEW', title: `${ITEM_TYPE_LABELS[change.type ?? 'PRODUCT']}: ${name}`, details: itemDetails(change, item) }
  }
  if (change.op === 'DELETE') return { op: 'REMOVE', title: name, details: [] }
  // A rename shows as the name's change; the title is the name it has now
  return { op: 'CHANGE', title: item?.name ?? name, details: itemDetails(change, item) }
}

function entryRow(change: EntryChange, entries: KnowledgeEntry[]): ChangeRow {
  const entry = entries.find((kept) => kept.id === change.entry_id)
  const title = change.op === 'UPDATE' ? (entry?.topic ?? change.topic ?? t('An entry that is no longer there')) : (change.topic ?? entry?.topic ?? '')
  if (change.op === 'DELETE') return { op: 'REMOVE', title, details: [] }
  const details: ChangeDetail[] = []
  if (change.kind && change.kind !== entry?.kind) {
    details.push({ label: t('Kind'), before: entry && ENTRY_KIND_LABELS[entry.kind], after: ENTRY_KIND_LABELS[change.kind] })
  }
  if (change.op === 'UPDATE' && change.topic && change.topic !== entry?.topic) {
    details.push({ label: t('Topic'), before: entry?.topic, after: change.topic })
  }
  if (change.content !== undefined && change.content !== entry?.content) {
    details.push({ label: t('Answer'), before: change.op === 'UPDATE' ? entry?.content : undefined, after: change.content })
  }
  return { op: change.op === 'CREATE' ? 'NEW' : 'CHANGE', title, details }
}

// The days whose hours the proposal changes, against the week as it is: the hours are always set whole
function hoursRows(proposed: ProposedHours | null, document: KnowledgeDocument): ChangeRow[] {
  if (proposed === null) return []
  const now = hoursDraftOf(document.weekly_hours)
  const next = hoursDraftOf(proposed.map((window) => ({ ...window, start: timeLabel(window.start), end: timeLabel(window.end) })))
  const details = DAYS.flatMap(({ day, name }) =>
    windowsLabel(now[day]) === windowsLabel(next[day])
      ? []
      : [{ label: name, before: windowsLabel(now[day]), after: windowsLabel(next[day]) }],
  )
  return details.length > 0 ? [{ op: 'CHANGE', title: t('The week'), details }] : []
}

// The kind of business a proposal gives: the type and the modules it turns on, and why
function businessRows(proposal: BusinessProposal | null): ChangeRow[] {
  if (proposal === null) return []
  const moduleLabel = (module: string) => BUSINESS_MODULES.find((kept) => kept.value === module)?.label ?? module
  const details: ChangeDetail[] = []
  if (proposal.business_type) {
    details.push({ label: t('Type'), after: BUSINESS_TYPES.find((kept) => kept.value === proposal.business_type)?.label ?? '' })
  }
  if (proposal.modules.length > 0) details.push({ label: t('Turns on'), after: proposal.modules.map(moduleLabel).join(', ') })
  if (proposal.reasoning) details.push({ label: t('Why'), after: proposal.reasoning })
  return [{ op: 'CHANGE', title: t('Kind of business'), details }]
}

const CLASS_RECORD_LABELS: Record<ClassChange['record'], string> = { TYPE: t('Class type'), SLOT: t('Class'), PLAN: t('Plan') }

const CLASS_FIELD_LABELS: Record<string, string> = {
  name: t('Name'),
  description: t('Description'),
  class_type: t('Class type'),
  weekday: t('Day'),
  on_date: t('Date'),
  start: t('Starts'),
  end: t('Ends'),
  capacity: t('Seats'),
  level: t('Level'),
  requires: t('Needs first'),
  teacher: t('Teacher'),
  room: t('Room'),
  kind: t('Kind'),
  period: t('Period'),
  period_days: t('Days it lasts'),
  price: t('Price'),
  materials_fee: t('Materials'),
  deposit: t('Deposit'),
  slots_per_week: t('Classes a week'),
  classes_per_period: t('Classes in all'),
  hours_per_period: t('Hours in all'),
  max_hours_per_day: t('Hours a day'),
  class_types: t('Classes allowed'),
  min_enrollments: t('Fewest enrolled'),
}

const PLAN_KINDS: Record<string, string> = { FIXED_SLOTS: t('Fixed classes'), FLEXIBLE: t('Flexible') }
const PLAN_PERIODS: Record<string, string> = { WEEK: t('Week'), MONTH: t('Month'), DAYS: t('Days') }

// What a new class that doesn't say its seats starts with (ASSUMED_SEATS in the classes module)
const ASSUMED_SEATS = 10

// A class field's value as the member reads it
function classValue(field: string, value: unknown, currency: string): string {
  if (value === null || value === undefined || value === '') return NONE
  if (field === 'weekday') return DAYS.find(({ day }) => day === value)?.name ?? String(value)
  if (field === 'kind') return PLAN_KINDS[String(value)] ?? String(value)
  if (field === 'period') return PLAN_PERIODS[String(value)] ?? String(value)
  if (field === 'price' || field === 'materials_fee' || field === 'deposit') return formatMoney(String(value), currency)
  if (field === 'hours_per_period' || field === 'max_hours_per_day') return `${value} h`
  if (Array.isArray(value)) return value.length > 0 ? value.join(', ') : t('Any')
  return String(value)
}

// The fields a change sets, against what they were. `currency` is not shown on its own: it goes with the prices
function classDetails(change: ClassChange): ChangeDetail[] {
  const currency = String(change.values.currency ?? change.before.currency ?? DEFAULT_CURRENCY)
  const shown = Object.keys(change.values).filter((field) => field in CLASS_FIELD_LABELS && !(change.op === 'CREATE' && field === 'name'))
  const details = shown.map((field) => ({
    label: CLASS_FIELD_LABELS[field],
    before: change.op === 'UPDATE' && field in change.before ? classValue(field, change.before[field], currency) : undefined,
    after: classValue(field, change.values[field], currency),
  }))
  if (change.op === 'CREATE' && change.record === 'SLOT' && !('capacity' in change.values)) {
    details.push({ label: t('Seats'), before: undefined, after: t('Not in the document: {ASSUMED_SEATS} until you set them', { ASSUMED_SEATS }) })
  }
  return details
}

function classRows(changes: ClassChange[]): ChangeRow[] {
  return changes.map((change) => ({
    op: change.op === 'CREATE' ? 'NEW' : change.op === 'UPDATE' ? 'CHANGE' : 'OFF',
    title: `${CLASS_RECORD_LABELS[change.record]}: ${change.label}`,
    details: change.op === 'DELETE' ? [] : classDetails(change),
  }))
}

const METHOD_KINDS: Record<string, string> = { BANK_ACCOUNT: t('Bank account'), DEUNA: 'DeUna', CASH: t('Cash'), OTHER: t('Other') }

const METHOD_FIELD_LABELS: Record<string, string> = {
  kind: t('Kind'),
  label: t('Name'),
  bank: t('Bank'),
  account_type: t('Account type'),
  account_number: t('Number'),
  holder_name: t('Holder'),
  holder_id: t('Holder’s ID'),
  link: t('Link'),
  notes: t('Notes'),
}

const HOURS_LABELS: Record<string, string> = {
  enrollment_hold_hours: t('Hours to pay to keep seats'),
  order_hold_hours: t('Hours to pay an order'),
}

function methodValue(field: string, value: unknown): string {
  if (value === null || value === undefined || value === '') return NONE
  return field === 'kind' ? (METHOD_KINDS[String(value)] ?? String(value)) : String(value)
}

// The ways to pay a proposal sets, and the hours to pay: what a client is told to pay to, so each field is shown
function paymentRows(methods: PaymentMethodChange[], hours: PaymentHoursChange | null): ChangeRow[] {
  const rows: ChangeRow[] = methods.map((change) => ({
    op: change.op === 'CREATE' ? 'NEW' : change.op === 'UPDATE' ? 'CHANGE' : 'OFF',
    title: t('Payment method: {label}', { label: change.label }),
    details:
      change.op === 'DELETE'
        ? []
        : Object.keys(change.values)
            .filter((field) => field in METHOD_FIELD_LABELS && !(change.op === 'CREATE' && field === 'label'))
            .map((field) => ({
              label: METHOD_FIELD_LABELS[field],
              before: change.op === 'UPDATE' && field in change.before ? methodValue(field, change.before[field]) : undefined,
              after: methodValue(field, change.values[field]),
            })),
  }))
  if (hours) {
    rows.push({
      op: 'CHANGE',
      title: t('Time to pay'),
      details: Object.keys(hours.values).map((field) => ({
        label: HOURS_LABELS[field] ?? field,
        before: field in hours.before ? String(hours.before[field]) : undefined,
        after: String(hours.values[field]),
      })),
    })
  }
  return rows
}

// What a proposal would do, against the document as it is now, for the owner to review. The proposal names an item or
// an entry by its id: the document gives its name and what it holds
export function reviewOf(changeSet: Pick<KnowledgeChangeSet, 'changes'>, document: KnowledgeDocument): ChangeReview {
  const { changes } = changeSet
  return {
    business: businessRows(changes.business),
    profile: PROFILE_FIELDS.filter((field) => field in changes.profile).map((field) => ({
      op: 'CHANGE' as const,
      title: PROFILE_LABELS[field],
      details: [{ label: PROFILE_LABELS[field], before: document.profile[field] ?? NONE, after: changes.profile[field] ?? NONE }],
    })),
    hours: hoursRows(changes.weekly_hours, document),
    classes: classRows(changes.classes),
    payments: paymentRows(changes.payment_methods, changes.payment_hours),
    items: changes.items.map((change) => itemRow(change, document)),
    entries: changes.entries.map((change) => entryRow(change, document.entries)),
  }
}
