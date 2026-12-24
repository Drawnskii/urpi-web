import { describe, expect, it } from 'vitest'

import { age, invoiceActions, type AdminInvoice } from '@/features/invoicing/model/invoicing'
import { checkLines, lineInputs, newLine } from '@/features/invoicing/model/lines'
import { invoiceSearch, monthOptions } from '@/features/invoicing/model/search'
import { checkSetup, readiness, setupDraft, setupInput, type Setup } from '@/features/invoicing/model/setup'

const buyer = { id_type: 'RUC' as const, identification: '1710034065001', name: 'Ana', address: null, email: null }
const finalConsumer = { ...buyer, id_type: 'FINAL_CONSUMER' as const }
const invoice = (values: Partial<AdminInvoice>) =>
  invoiceActions({ status: 'AUTHORIZED', buyer, document_type: 'INVOICE', creditable: '23.00', ...values })

describe('invoiceActions', () => {
  it('lets an authorized one with an identified buyer be annulled or credited', () => {
    expect(invoice({})).toEqual({ ride: true, email: true, fix: false, creditNote: true, annul: true })
    expect(invoice({ document_type: 'CREDIT_NOTE', creditable: '0' })).toMatchObject({ creditNote: false, annul: true })
  })

  it('offers consumidor final neither', () => {
    expect(invoice({ buyer: finalConsumer })).toMatchObject({ creditNote: false, annul: false })
  })

  it('offers a refused one only to be fixed, and an annulled one only its copies', () => {
    expect(invoice({ status: 'REJECTED' })).toEqual({ ride: false, email: false, fix: true, creditNote: false, annul: false })
    expect(invoice({ status: 'ANNULLED' })).toMatchObject({ ride: true, email: true, creditNote: false, annul: false })
  })
})

describe('age', () => {
  it('counts whole days', () => {
    const now = new Date('2026-12-24T12:00:00Z')
    expect(age('2026-12-24T01:00:00Z', now)).toBe('today')
    expect(age('2026-12-23T11:00:00Z', now)).toBe('1 day')
    expect(age('2026-12-20T10:00:00Z', now)).toBe('4 days')
  })
})

describe('invoiceSearch', () => {
  const now = new Date(2026, 0, 15)

  it('shows this month unless the address says otherwise', () => {
    expect(invoiceSearch(new URLSearchParams(), now).month).toBe('2026-01')
    expect(invoiceSearch(new URLSearchParams('month=all'), now).month).toBeNull()
  })

  it('ignores what it doesn’t know', () => {
    const search = invoiceSearch(new URLSearchParams('status=toString&environment=3'), now)
    expect(search).toMatchObject({ status: null, environment: null })
  })

  it('offers the months back, across the year', () => {
    expect(Object.keys(monthOptions(now)).slice(0, 3)).toEqual(['all', '2026-01', '2025-12'])
  })
})

describe('lines', () => {
  const line = { ...newLine(15), description: ' Setup ', unit_price: '12,50' }

  it('names what stops a line from being sent', () => {
    expect(checkLines([])).toBe('Add a line')
    expect(checkLines([{ ...line, quantity: '0' }])).toContain('quantity')
    expect(checkLines([line, { ...line, unit_price: 'x' }])).toContain('Line 2')
    expect(checkLines([line])).toBeUndefined()
  })

  it('sends what was typed as the backend reads it', () => {
    expect(lineInputs([line])).toEqual([{ description: 'Setup', quantity: '1', unit_price: '12.50', iva_rate: 15 }])
  })
})

describe('setup', () => {
  const series = { environment: 1 as const, document_type: 'INVOICE' as const, establishment: '001', emission_point: '001' }
  const setup: Setup = {
    issuer: {
      ruc: '',
      business_name: '',
      trade_name: '',
      address: '',
      branch_address: '',
      accounting_required: false,
      rimpe: false,
      special_taxpayer: '',
      withholding_agent: '',
      large_taxpayer: '',
    },
    iva_rate: 15,
    line_description: 'Urpi',
    payment_form: '20',
    extra_fields: { Web: 'urpi.app' },
    auto_invoice: true,
    auto_email: true,
    series: [{ ...series, first_number: 7, used: true }],
    environment: 1,
    production_since: null,
    certificate_owner: null,
    certificate_expires_at: null,
    problems: ['CERTIFICATE_EXPIRED'],
    tested: false,
  }

  it('goes through the form and back unchanged, without what only the backend says', () => {
    expect(setupInput(setupDraft(setup))).toEqual({
      issuer: setup.issuer,
      iva_rate: 15,
      line_description: 'Urpi',
      payment_form: '20',
      extra_fields: { Web: 'urpi.app' },
      auto_invoice: true,
      auto_email: true,
      series: [{ ...series, first_number: 7 }],
    })
  })

  it('catches a bad series or two fields of one name', () => {
    const draft = setupDraft(setup)
    expect(checkSetup(draft)).toBeUndefined()
    expect(checkSetup({ ...draft, series: [{ ...draft.series[0], emission_point: '1' }] })).toContain('three digits')
    expect(checkSetup({ ...draft, extra_fields: [draft.extra_fields[0], draft.extra_fields[0]] })).toContain('same name')
  })

  it('lists what production still needs', () => {
    expect(readiness(setup).map(({ isDone }) => isDone)).toEqual([true, false, false])
  })
})
