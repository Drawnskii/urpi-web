import { useMutation, useQueryClient } from '@tanstack/react-query'

import type { BillingDetails } from '@/features/billing'
import { platformQueries } from '@/features/platform'
import { downloadFile } from '@/shared/lib'

import { invoicingApi } from './invoicing-api'
import { invoicingKeys } from './invoicing-queries'

// However each one went, what invoicing shows and the audit log are read again
function useInvoicingChange<Input, Answer>(change: (input: Input) => Promise<Answer>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: invoicingKeys.all }),
        queryClient.invalidateQueries({ queryKey: platformQueries.all() }),
      ]),
  })
}

export const useSaveSetup = () => useInvoicingChange(invoicingApi.saveSetup)
export const useUploadCertificate = () => useInvoicingChange(invoicingApi.uploadCertificate)
export const useSetEnvironment = () => useInvoicingChange(invoicingApi.setEnvironment)
export const useSendTestInvoice = () => useInvoicingChange(invoicingApi.sendTest)
export const useIssueInvoice = () => useInvoicingChange(invoicingApi.issue)
export const useResendInvoice = () => useInvoicingChange(invoicingApi.resend)
export const useRetryInvoice = () => useInvoicingChange(invoicingApi.retry)
export const useDiscardInvoice = () => useInvoicingChange(invoicingApi.discard)
export const useIssueCreditNote = () => useInvoicingChange(invoicingApi.issueCreditNote)
export const useConfirmAnnulment = () => useInvoicingChange(invoicingApi.confirmAnnulment)
export const useSetTaxData = (tenantId: string) =>
  useInvoicingChange((details: BillingDetails) => invoicingApi.setTaxData(tenantId, details))

// Fetches a file (with the session, which a plain link would not carry to the API) and saves it
export function useDownload() {
  return useMutation({
    mutationFn: async ({ file, name }: { file: () => Promise<Blob>; name: string }) => downloadFile(await file(), name),
  })
}
