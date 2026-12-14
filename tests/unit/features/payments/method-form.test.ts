import { describe, expect, it } from 'vitest'

import {
  EMPTY_METHOD,
  FIELDS_OF_KIND,
  methodDraftOf,
  toMethodInput,
  validateMethod,
  type MethodDraft,
} from '@/features/payments/model/method-form'
import type { PaymentMethod } from '@/features/payments/model/payments'

const bank: MethodDraft = {
  ...EMPTY_METHOD,
  label: ' Pichincha ',
  bank: 'Banco Pichincha',
  account_type: 'ahorros',
  account_number: ' 2200123456 ',
  holder_name: 'Ritmo Latino SA',
  notes: 'Pon tu nombre',
}

describe('validateMethod', () => {
  it('asks for a name, and for what a client needs to pay each kind', () => {
    expect(validateMethod(EMPTY_METHOD)).toMatch(/name/)
    expect(validateMethod({ ...EMPTY_METHOD, label: 'X' })).toBe('A bank account needs its bank and its number')
    expect(validateMethod({ ...bank, bank: '' })).toBe('A bank account needs its bank and its number')
    expect(validateMethod({ ...EMPTY_METHOD, label: 'DeUna', kind: 'DEUNA' })).toBe(
      'DeUna needs its link or the number it is paid to',
    )
    expect(validateMethod({ ...EMPTY_METHOD, label: 'DeUna', kind: 'DEUNA', link: 'https://deuna.app/x' })).toBeUndefined()
    expect(validateMethod({ ...EMPTY_METHOD, label: 'Efectivo', kind: 'CASH' })).toBeUndefined()
    expect(validateMethod(bank)).toBeUndefined()
  })

  it('refuses a name longer than the backend takes', () => {
    expect(validateMethod({ ...bank, label: 'x'.repeat(101) })).toMatch(/at most 100/)
  })
})

describe('toMethodInput', () => {
  it('trims, sends an emptied field as null and only what the kind asks for', () => {
    expect(toMethodInput(bank)).toEqual({
      kind: 'BANK_ACCOUNT',
      label: 'Pichincha',
      bank: 'Banco Pichincha',
      account_type: 'ahorros',
      account_number: '2200123456',
      holder_name: 'Ritmo Latino SA',
      holder_id: null,
      link: null,
      notes: 'Pon tu nombre',
    })
  })

  it('drops what a kind has no field for, even if it was typed before the kind changed', () => {
    const cash = toMethodInput({ ...bank, kind: 'CASH', label: 'Efectivo' })

    expect(FIELDS_OF_KIND.CASH).toEqual(['notes'])
    expect(cash).toMatchObject({ kind: 'CASH', bank: null, account_number: null, notes: 'Pon tu nombre' })
  })
})

describe('methodDraftOf', () => {
  it('starts empty for a new method and from the method for a change, null as empty', () => {
    const method: PaymentMethod = {
      id: 'm1',
      kind: 'DEUNA',
      label: 'DeUna',
      bank: null,
      account_type: null,
      account_number: null,
      holder_name: 'Ana',
      holder_id: null,
      link: 'https://deuna.app/x',
      notes: null,
      is_active: false,
      description: 'DeUna https://deuna.app/x',
    }

    expect(methodDraftOf(null)).toEqual(EMPTY_METHOD)
    expect(methodDraftOf(method)).toMatchObject({ kind: 'DEUNA', bank: '', link: 'https://deuna.app/x', is_active: false })
  })
})
