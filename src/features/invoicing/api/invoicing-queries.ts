import { keepPreviousData, queryOptions } from '@tanstack/react-query'

import { isSettled } from '../model/invoicing'
import type { InvoiceSearch } from '../model/search'
import { invoicingApi } from './invoicing-api'

export const invoicingKeys = {
  all: ['invoicing'] as const,
  setup: () => [...invoicingKeys.all, 'setup'] as const,
  taxData: (tenantId: string) => [...invoicingKeys.all, 'tax-data', tenantId] as const,
}

// The worker signs and sends within seconds: what waits on the SRI is read again until it has answered
const WAITING_MS = 5_000

export const invoicingQueries = {
  setup: () => queryOptions({ queryKey: invoicingKeys.setup(), queryFn: invoicingApi.getSetup }),
  list: (search: InvoiceSearch) =>
    queryOptions({
      queryKey: [...invoicingKeys.all, 'list', search],
      queryFn: () => invoicingApi.list(search),
      placeholderData: keepPreviousData,
      refetchInterval: (query) => (query.state.data?.invoices.every(isSettled) === false ? WAITING_MS : false),
    }),
  // The test invoice, until the SRI answers: it being authorized is part of the setup's readiness
  test: (invoiceId: string) =>
    queryOptions({
      queryKey: [...invoicingKeys.all, 'test', invoiceId],
      queryFn: async ({ client }) => {
        const invoice = await invoicingApi.get(invoiceId)
        if (isSettled(invoice)) void client.invalidateQueries({ queryKey: invoicingKeys.setup() })
        return invoice
      },
      refetchInterval: (query) => (query.state.data && isSettled(query.state.data) ? false : WAITING_MS),
    }),
  taxData: (tenantId: string) =>
    queryOptions({ queryKey: invoicingKeys.taxData(tenantId), queryFn: () => invoicingApi.getTaxData(tenantId) }),
}
