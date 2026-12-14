import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { paymentsApi } from '@/features/payments/api/payments-api'
import { paymentsKeys } from '@/features/payments/api/payments-queries'
import { owedLabel, paymentStatusVariant, warningsOf } from '@/features/payments/model/payments'
import { formatMoney } from '@/shared/lib'
import { configureHttp } from '@/shared/api/http-client'

describe('warningsOf', () => {
  it('says nothing for a receipt that matches and has no flags', () => {
    expect(warningsOf({ receipt_check: 'MATCHES', flags: [] })).toEqual([])
    expect(warningsOf({ receipt_check: null, flags: [] })).toEqual([])
  })

  it('names what to look at twice: the check first, then each flag', () => {
    expect(warningsOf({ receipt_check: 'PARTIAL', flags: ['DUPLICATE_FILE', 'ACCOUNT_DIFFERS'] })).toEqual([
      'Less than is owed',
      'This same photo was sent for another payment',
      'Paid to an account that is not one of the business’s',
    ])
  })
})

describe('what a payment shows', () => {
  it('writes what is owed in the viewer’s money and tells the ones that wait for a member apart', () => {
    expect(owedLabel({ amount_expected: '45.00', currency: 'USD' })).toBe(formatMoney('45.00', 'USD'))
    expect(paymentStatusVariant('RECEIVED')).toBe('default')
    expect(paymentStatusVariant('EXPIRED')).toBe('destructive')
  })
})

describe('paymentsApi', () => {
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>

  beforeEach(() => {
    configureHttp({ getHeaders: () => ({}) })
    fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify([]), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const urls = () => fetchMock.mock.calls.map(([url, init]) => [String(url).replace(/^.*\/payments/, '/payments'), init?.method ?? 'GET'])

  it('asks for the receipts to confirm and for one client’s payments by the backend’s names', async () => {
    await paymentsApi.list({ statuses: ['RECEIVED'] })
    await paymentsApi.list({ clientId: 'c1', subjectKind: 'ORDER', subjectId: 'o1' })

    expect(urls()).toEqual([
      ['/payments?status=RECEIVED', 'GET'],
      ['/payments?client_id=c1&subject_kind=ORDER&subject_id=o1', 'GET'],
    ])
  })

  it('confirms with the amount that arrived, rejects with a reason and records a payment', async () => {
    await paymentsApi.confirm('p1', '20.00')
    await paymentsApi.reject('p1', 'No es')
    await paymentsApi.record({ subject_kind: 'ENROLLMENT', subject_id: 'e1', amount: '30', method_label: 'Efectivo' })

    expect(urls()).toEqual([
      ['/payments/p1/confirm', 'POST'],
      ['/payments/p1/reject', 'POST'],
      ['/payments/record', 'POST'],
    ])
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({ amount: '20.00' })
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual({ reason: 'No es' })
  })
})

describe('paymentsKeys', () => {
  it('keeps every key under one root, so a decision can read them all again', () => {
    for (const key of [paymentsKeys.list({}), paymentsKeys.counts(), paymentsKeys.methods(), paymentsKeys.settings()]) {
      expect(key.slice(0, 1)).toEqual(paymentsKeys.all)
    }
  })
})
