import {
  DEAL_TITLE_MAX_LENGTH,
  DEFAULT_CURRENCY,
  type Deal,
  type DealDetailsInput,
} from './deal'

// What the deal form holds while it's typed: all text. Unassigned owner and no close date are ''
export interface DealDraft {
  title: string
  value: string
  currency: string
  owner_member_id: string
  expected_close_date: string
}

export type DealDraftErrors = Partial<Record<keyof DealDraft, string>>

export const emptyDraft: DealDraft = {
  title: '',
  value: '',
  currency: DEFAULT_CURRENCY,
  owner_member_id: '',
  expected_close_date: '',
}

export function draftOf(deal: Deal): DealDraft {
  return {
    title: deal.title,
    value: deal.value ?? '',
    currency: deal.currency ?? DEFAULT_CURRENCY,
    owner_member_id: deal.owner_member_id ?? '',
    expected_close_date: deal.expected_close_date ?? '',
  }
}

// What the backend takes: no value takes its currency away with it
export function inputOf(draft: DealDraft): DealDetailsInput {
  const value = normalizeAmount(draft.value)
  return {
    title: draft.title.trim(),
    value: value || null,
    currency: value ? draft.currency.trim().toUpperCase() : null,
    owner_member_id: draft.owner_member_id || null,
    expected_close_date: draft.expected_close_date || null,
  }
}

const AMOUNT = /^\d{1,10}([.,]\d{1,2})?$/
const CURRENCY = /^[A-Za-z]{3}$/

export function validateDraft(draft: DealDraft): DealDraftErrors {
  const errors: DealDraftErrors = {}
  const title = draft.title.trim()
  if (!title) errors.title = 'Required'
  else if (title.length > DEAL_TITLE_MAX_LENGTH) errors.title = `${DEAL_TITLE_MAX_LENGTH} characters at most`
  const value = draft.value.trim()
  if (value && !AMOUNT.test(value)) errors.value = 'A number with up to two decimals'
  if (value && !CURRENCY.test(draft.currency.trim())) errors.currency = 'Three letters, like USD'
  return errors
}

// The decimal point the backend reads: a comma typed as one is accepted
export function normalizeAmount(value: string) {
  return value.trim().replace(',', '.')
}

export const hasErrors = (errors: DealDraftErrors) => Object.keys(errors).length > 0
