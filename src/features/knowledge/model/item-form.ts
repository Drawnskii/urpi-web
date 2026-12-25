import { t } from '@/shared/i18n'
import { formatCount, isAmount, normalizeAmount } from '@/shared/lib'

import {
  DEFAULT_CURRENCY,
  ITEM_CATEGORY_MAX_LENGTH,
  ITEM_DESCRIPTION_MAX_LENGTH,
  ITEM_NAME_MAX_LENGTH,
  ITEM_UNIT_MAX_LENGTH,
  type AddItemInput,
  type CatalogItem,
  type CatalogItemType,
  type ChangeItemInput,
  type ItemOption,
} from './knowledge'

// What the item form holds while it's typed: all text, '' for a field with nothing. No price is "on request", no stock
// is "not tracked"
export interface ItemDraft {
  type: CatalogItemType
  name: string
  category: string
  description: string
  price: string
  currency: string
  unit: string
  duration: string // minutes
  stock: string
  is_available: boolean
  options: ItemOption[] // products only
}

export type ItemErrors = Partial<Record<Exclude<keyof ItemDraft, 'type' | 'is_available'>, string>>

const CURRENCY = /^[A-Z]{3}$/
const WHOLE = /^\d{1,9}$/

export const emptyItem = (type: CatalogItemType): ItemDraft => ({
  type,
  name: '',
  category: '',
  description: '',
  price: '',
  currency: DEFAULT_CURRENCY,
  unit: '',
  duration: '',
  stock: '',
  is_available: true,
  options: [],
})

export function itemDraftOf(item: CatalogItem): ItemDraft {
  return {
    type: item.type,
    name: item.name,
    category: item.category ?? '',
    description: item.description ?? '',
    price: item.price ?? '',
    currency: item.currency ?? DEFAULT_CURRENCY,
    unit: item.unit ?? '',
    duration: item.duration_minutes === null ? '' : String(item.duration_minutes),
    stock: item.stock === null ? '' : String(item.stock),
    is_available: item.is_available,
    // "0.00" reads as nothing added
    options: item.options.map((option) => ({ ...option, price: Number(option.price) ? option.price : '' })),
  }
}

// What's missing, malformed or too long before saving. A service needs its length to be booked, but not to be listed
export function checkItem(draft: ItemDraft): ItemErrors {
  const errors: ItemErrors = {}
  const name = draft.name.trim()
  if (!name) errors.name = t('Required')
  else if (name.length > ITEM_NAME_MAX_LENGTH) errors.name = t('At most {ITEM_NAME_MAX_LENGTH} characters', { ITEM_NAME_MAX_LENGTH })
  if (draft.category.trim().length > ITEM_CATEGORY_MAX_LENGTH) errors.category = t('At most {ITEM_CATEGORY_MAX_LENGTH} characters', { ITEM_CATEGORY_MAX_LENGTH })
  if (draft.unit.trim().length > ITEM_UNIT_MAX_LENGTH) errors.unit = t('At most {ITEM_UNIT_MAX_LENGTH} characters', { ITEM_UNIT_MAX_LENGTH })
  if (draft.description.trim().length > ITEM_DESCRIPTION_MAX_LENGTH) {
    errors.description = t('At most {count} characters', { count: formatCount(ITEM_DESCRIPTION_MAX_LENGTH) })
  }
  const priceError = checkPrice(draft.price)
  if (priceError) errors.price = priceError
  if (draft.price.trim() && !CURRENCY.test(draft.currency.trim().toUpperCase())) errors.currency = t('Three letters, like USD')
  if (draft.duration.trim() && !(WHOLE.test(draft.duration.trim()) && Number(draft.duration) > 0)) {
    errors.duration = t('Minutes, more than 0')
  }
  const stockError = checkStock(draft.stock)
  if (stockError) errors.stock = stockError
  const optionsError = checkOptions(draft.options)
  if (optionsError) errors.options = optionsError
  return errors
}

// Each option says its group and its name, a name only once (a client says the name alone), and adds a price or nothing
function checkOptions(options: ItemOption[]) {
  if (options.some((option) => !option.group.trim() || !option.name.trim())) return t('Every option needs its group and name')
  const names = new Set(options.map((option) => option.name.trim().toLowerCase()))
  if (names.size !== options.length) return t('Two options have the same name')
  return options.some((option) => checkPrice(option.price)) ? t('Extra prices like 2.50') : undefined
}

// A price with at most two decimals, or nothing for "on request"; a comma typed as the decimal point is read as one
export function checkPrice(text: string) {
  const price = normalizeAmount(text)
  return price && !isAmount(price) ? t('A price like 12.50') : undefined
}

// Whole units in stock, or nothing for "not tracked"
export function checkStock(text: string) {
  const stock = text.trim()
  return stock && !WHOLE.test(stock) ? t('A whole number') : undefined
}

// What the backend takes for a price: no price takes its currency away with it, and a price brings one
export function priceInput(text: string, currency: string | null): { price: string | null; currency: string | null } {
  const price = normalizeAmount(text)
  return price ? { price, currency: (currency ?? DEFAULT_CURRENCY).trim().toUpperCase() } : { price: null, currency: null }
}

export function stockInput(text: string) {
  return text.trim() === '' ? null : Number(text.trim())
}

const orNull = (text: string) => text.trim() || null

// The fields as the backend takes them. Only what applies to the type is sent: a product has no length, a service no stock
function itemFields(draft: ItemDraft): Required<ChangeItemInput> {
  const isService = draft.type === 'SERVICE'
  return {
    name: draft.name.trim(),
    category: orNull(draft.category),
    description: orNull(draft.description),
    ...priceInput(draft.price, draft.currency),
    unit: orNull(draft.unit),
    duration_minutes: isService && draft.duration.trim() ? Number(draft.duration) : null,
    stock: isService ? null : stockInput(draft.stock),
    is_available: draft.is_available,
    options: isService
      ? []
      : draft.options.map((option) => ({
          group: option.group.trim(),
          name: option.name.trim(),
          price: normalizeAmount(option.price) || '0',
        })),
  }
}

// A new item
export function addItemInput(draft: ItemDraft): AddItemInput {
  return { type: draft.type, ...itemFields(draft) }
}

// Only what changed, to PATCH: the backend leaves the rest alone. None: nothing to send
export function itemChanges(item: CatalogItem, draft: ItemDraft): ChangeItemInput | undefined {
  const before = itemFields(itemDraftOf(item))
  const after = itemFields(draft)
  // Compared as JSON: the options are a list, the rest plain values
  const changes = Object.fromEntries(
    Object.entries(after).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(before[key as keyof typeof before])),
  )
  return Object.keys(changes).length > 0 ? changes : undefined
}
