import { t } from '@/shared/i18n'

import {
  METHOD_LABEL_MAX_LENGTH,
  type PaymentMethod,
  type PaymentMethodInput,
  type PaymentMethodKind,
} from './payments'

// What the form holds: text as typed. The backend's own limits are 50 to 500 characters (PaymentMethodIn)
export interface MethodDraft {
  kind: PaymentMethodKind
  label: string
  bank: string
  account_type: string
  account_number: string
  holder_name: string
  holder_id: string
  link: string
  notes: string
  is_active: boolean
}

export const EMPTY_METHOD: MethodDraft = {
  kind: 'BANK_ACCOUNT',
  label: '',
  bank: '',
  account_type: '',
  account_number: '',
  holder_name: '',
  holder_id: '',
  link: '',
  notes: '',
  is_active: true,
}

export function methodDraftOf(method: PaymentMethod | null): MethodDraft {
  if (method === null) return EMPTY_METHOD
  return {
    kind: method.kind,
    label: method.label,
    bank: method.bank ?? '',
    account_type: method.account_type ?? '',
    account_number: method.account_number ?? '',
    holder_name: method.holder_name ?? '',
    holder_id: method.holder_id ?? '',
    link: method.link ?? '',
    notes: method.notes ?? '',
    is_active: method.is_active,
  }
}

// The fields a kind asks for: the others aren't shown (a cash method has none)
export const FIELDS_OF_KIND: Record<PaymentMethodKind, (keyof MethodDraft)[]> = {
  BANK_ACCOUNT: ['bank', 'account_type', 'account_number', 'holder_name', 'holder_id', 'notes'],
  DEUNA: ['account_number', 'link', 'holder_name', 'notes'],
  CASH: ['notes'],
  OTHER: ['link', 'account_number', 'notes'],
}

// What the backend refuses (PaymentMethodDetails), told before it travels. Nothing: it can be sent
export function validateMethod(draft: MethodDraft): string | undefined {
  if (!draft.label.trim()) return t('Give it a name, like “Banco Pichincha”')
  if (draft.label.trim().length > METHOD_LABEL_MAX_LENGTH) return t('The name is at most {METHOD_LABEL_MAX_LENGTH} characters', { METHOD_LABEL_MAX_LENGTH })
  if (draft.kind === 'BANK_ACCOUNT' && !(draft.bank.trim() && draft.account_number.trim())) {
    return t('A bank account needs its bank and its number')
  }
  if (draft.kind === 'DEUNA' && !(draft.link.trim() || draft.account_number.trim())) {
    return t('DeUna needs its link or the number it is paid to')
  }
  return undefined
}

// Only what the kind asks for is sent; an emptied field is null
export function toMethodInput(draft: MethodDraft): PaymentMethodInput {
  const shown = FIELDS_OF_KIND[draft.kind]
  const text = (field: keyof MethodDraft) => {
    const value = shown.includes(field) ? String(draft[field]).trim() : ''
    return value === '' ? null : value
  }
  return {
    kind: draft.kind,
    label: draft.label.trim(),
    bank: text('bank'),
    account_type: text('account_type'),
    account_number: text('account_number'),
    holder_name: text('holder_name'),
    holder_id: text('holder_id'),
    link: text('link'),
    notes: text('notes'),
  }
}
