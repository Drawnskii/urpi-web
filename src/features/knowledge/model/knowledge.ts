import type { BusinessModule, BusinessType } from '@/features/tenants'
import { t } from '@/shared/i18n'

// Mirrors app/modules/knowledge/api/schemas.py. Money is a decimal string on the wire: never a float

export type CatalogItemType = 'PRODUCT' | 'SERVICE'

// Mirrors CatalogItemOut
// One choice of a group a product offers (a size, a flavor); price: what it adds, a decimal
export interface ItemOption {
  group: string
  name: string
  price: string
}

export interface CatalogItem {
  id: string
  type: CatalogItemType
  name: string
  category: string | null
  description: string | null
  price: string | null // none: price on request
  currency: string | null // none when there is no price
  unit: string | null
  duration_minutes: number | null // a service booked by appointment has one
  stock: number | null // none: not tracked
  is_available: boolean
  attributes: Record<string, string>
  options: ItemOption[]
  updated_at: string
}

// Mirrors CatalogItemIn
export interface AddItemInput {
  type: CatalogItemType
  name: string
  category?: string | null
  description?: string | null
  price?: string | null
  currency?: string | null
  unit?: string | null
  duration_minutes?: number | null
  stock?: number | null
  is_available?: boolean
  options?: ItemOption[]
}

// Mirrors CatalogItemPatchIn: only the fields sent change, and null clears one
export type ChangeItemInput = Partial<Omit<AddItemInput, 'type'>>

export type EntryKind = 'FAQ' | 'POLICY' | 'ABOUT' | 'OTHER'

// Mirrors KnowledgeEntryOut
export interface KnowledgeEntry {
  id: string
  kind: EntryKind
  topic: string
  content: string
  position: number
  updated_at: string
}

// Mirrors KnowledgeEntryIn and KnowledgeEntryPatchIn
export interface AddEntryInput {
  kind: EntryKind
  topic: string
  content: string
}
export type ChangeEntryInput = Partial<AddEntryInput>

// Mirrors BusinessProfileOut: what the agent always knows about the business
export const PROFILE_FIELDS = [
  'description',
  'address',
  'address_reference',
  'city',
  'phone',
  'email',
  'website',
  'payment_methods',
  'delivery_info',
  'policies',
  'extra',
] as const
export type ProfileField = (typeof PROFILE_FIELDS)[number]
export type BusinessProfile = Record<ProfileField, string | null>

// Mirrors OpeningWindowOut: 1 = Monday ... 7 = Sunday, times as "HH:MM:SS"
export interface OpeningWindow {
  day: number
  start: string
  end: string
}

// Mirrors KnowledgeDocumentOut: everything the business told Urpi
export interface KnowledgeDocument {
  profile: BusinessProfile
  weekly_hours: OpeningWindow[]
  products: CatalogItem[]
  services: CatalogItem[]
  entries: KnowledgeEntry[]
  pending_change_sets: number // proposals waiting for the owner
  chunks_pending_embedding: number // > 0: search is catching up with the last edits
}

type SourceStatus = 'PENDING' | 'EXTRACTING' | 'EXTRACTED' | 'FAILED'

// Mirrors KnowledgeSourceOut: an upload or a text, with where its reading stands
export interface KnowledgeSource {
  id: string
  kind: 'FILE' | 'TEXT'
  title: string
  status: SourceStatus
  mime_type: string | null
  size_bytes: number | null
  replaces_catalog: boolean
  error_message: string | null // FAILED only
  content_erased_at: string | null
  created_at: string
  updated_at: string
}

type ChangeOp = 'CREATE' | 'UPDATE' | 'DELETE'

// What a change set says about one item. An UPDATE names the item by id and carries only the fields it sets: `fields`
// says which, so that a field cleared to null can be told from one left alone
export interface ItemChange {
  op: ChangeOp
  item_id?: string
  type?: CatalogItemType
  fields: string[]
  name?: string | null
  category?: string | null
  description?: string | null
  price?: string | null
  currency?: string | null
  unit?: string | null
  duration_minutes?: number | null
  stock?: number | null
  is_available?: boolean | null
  attributes?: Record<string, string> | null
}

export interface EntryChange {
  op: ChangeOp
  entry_id?: string
  kind?: EntryKind
  topic?: string
  content?: string
}

// The hours a change set sets: the whole week, times as "HH:MM"
export type ProposedHours = { day: number; start: string; end: string }[]

// What a change set says about the kind of business: the type (none: it stays) and the modules to turn on, with why. It
// only turns modules on
export interface BusinessProposal {
  business_type: BusinessType | null
  modules: BusinessModule[]
  reasoning: string
}

export type ClassRecord = 'TYPE' | 'SLOT' | 'PLAN'

// A class type, a weekly class or a plan a change set sets. `values` are the fields it sets, as the classes module
// stores them (times "19:00", prices "45.00", a plan's class types by name); `before` is what they were when it was
// proposed (an UPDATE). A DELETE switches the row off
export interface ClassChange {
  record: ClassRecord
  op: ChangeOp
  record_id?: string
  label: string
  values: Record<string, unknown>
  before: Record<string, unknown>
}

// A way the business is paid a change set sets (a bank account, DeUna, cash): `values` are the fields it sets as the payments
// module stores them, `before` what they were when it was proposed. A DELETE switches it off. A client is told to pay to
// it: the owner always reviews it
export interface PaymentMethodChange {
  op: ChangeOp
  method_id?: string
  label: string
  values: Record<string, unknown>
  before: Record<string, unknown>
}

// The hours a client has to pay (`enrollment_hold_hours`, `order_hold_hours`) and what they were
export interface PaymentHoursChange {
  values: Record<string, number>
  before: Record<string, number>
}

export interface ProposedChanges {
  profile: Partial<Record<ProfileField, string | null>>
  weekly_hours: ProposedHours | null // none: the hours are left alone
  items: ItemChange[]
  entries: EntryChange[]
  business: BusinessProposal | null
  classes: ClassChange[]
  payment_methods: PaymentMethodChange[]
  payment_hours: PaymentHoursChange | null
}

// Mirrors KnowledgeChangeSetOut
export interface KnowledgeChangeSet {
  id: string
  origin: 'EXTRACTION' | 'MANUAL_EDIT'
  status: 'PROPOSED' | 'APPLIED' | 'DISCARDED'
  source_id: string | null
  summary: Record<string, number>
  changes: ProposedChanges
  created_at: string
  applied_at: string | null
}

// The longest text each field takes (domain/entities.py, value_objects.py): longer is a 422
export const ITEM_NAME_MAX_LENGTH = 200
export const ITEM_CATEGORY_MAX_LENGTH = 100
export const ITEM_OPTION_NAME_MAX_LENGTH = 50
export const ITEM_OPTIONS_MAX = 30
export const ITEM_UNIT_MAX_LENGTH = 50
export const ITEM_DESCRIPTION_MAX_LENGTH = 5000
export const ENTRY_TOPIC_MAX_LENGTH = 200
export const ENTRY_CONTENT_MAX_LENGTH = 20_000
export const SOURCE_TITLE_MAX_LENGTH = 255
export const SOURCE_TEXT_MAX_LENGTH = 50_000
export const UPLOAD_MAX_MB = 15
export const DEFAULT_CURRENCY = 'USD'

const PROFILE_TEXT_MAX_LENGTH = 5000
const PROFILE_MAX_LENGTHS: Partial<Record<ProfileField, number>> = { city: 100, phone: 50, email: 255, website: 255 }

export function profileMaxLength(field: ProfileField) {
  return PROFILE_MAX_LENGTHS[field] ?? PROFILE_TEXT_MAX_LENGTH
}

// Fields that are a line, not a paragraph
export const PROFILE_LINE_FIELDS: readonly ProfileField[] = ['city', 'phone', 'email', 'website']

export const PROFILE_LABELS: Record<ProfileField, string> = {
  description: t('About the business'),
  address: t('Address'),
  address_reference: t('How to find it'),
  city: t('City'),
  phone: t('Phone'),
  email: t('Email'),
  website: t('Website'),
  payment_methods: t('How to pay'),
  delivery_info: t('Delivery'),
  policies: t('Policies'),
  extra: t('Anything else'),
}

export const ENTRY_KIND_LABELS: Record<EntryKind, string> = {
  FAQ: t('Question'),
  POLICY: t('Policy'),
  ABOUT: t('About us'),
  OTHER: t('Other'),
}

export const ITEM_TYPE_LABELS: Record<CatalogItemType, string> = { PRODUCT: t('Product'), SERVICE: t('Service') }

export const SOURCE_STATUS_LABELS: Record<SourceStatus, string> = {
  PENDING: t('Waiting'),
  EXTRACTING: t('Reading'),
  EXTRACTED: t('Read'),
  FAILED: t('Failed'),
}

// What the extraction reads (SUPPORTED_FILE_TYPES): the file input's `accept`
export const UPLOAD_ACCEPT = [
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.docx',
  '.xlsx',
  '.csv',
  '.txt',
  '.md',
].join(',')

export function isReading(source: Pick<KnowledgeSource, 'status'>) {
  return source.status === 'PENDING' || source.status === 'EXTRACTING'
}
