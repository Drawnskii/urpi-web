import { createFileRoute } from '@tanstack/react-router'

import { paymentsQueries, TO_CONFIRM } from '@/features/payments'
import { PaymentsPage } from '@/pages/payments/payments-page'
import { PaymentsPageSkeleton } from '@/pages/payments/payments-page-skeleton'

// Every member reads and decides (the backend lets them); the tab opens on the receipts to confirm
export const Route = createFileRoute('/_app/payments')({
  loader: ({ context }) => context.queryClient.ensureQueryData(paymentsQueries.list({ statuses: TO_CONFIRM })),
  pendingComponent: PaymentsPageSkeleton,
  component: PaymentsPage,
})
