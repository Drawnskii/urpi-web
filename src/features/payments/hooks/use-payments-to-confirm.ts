import { useQuery } from '@tanstack/react-query'

import { paymentsQueries } from '../api/payments-queries'

// How many receipts wait for a member: the menu's badge. Not asked until the badge is on screen
export function usePaymentsToConfirm() {
  const { data } = useQuery(paymentsQueries.counts())
  return data?.to_confirm ?? 0
}
