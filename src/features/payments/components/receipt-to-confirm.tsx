import { useQuery } from '@tanstack/react-query'
import { ReceiptTextIcon } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

import { paymentsQueries } from '../api/payments-queries'
import { TO_CONFIRM } from '../model/payments'
import { PaymentDrawer } from './payment-drawer'

// The way straight to a receipt that waits for a member, wherever what it pays is listed; nothing while none waits
export function ReceiptToConfirm({ subjectId }: { subjectId: string }) {
  // One read for every place that asks: the receipts that wait, as the payments page lists them
  const { data: waiting } = useQuery(paymentsQueries.list({ statuses: TO_CONFIRM }))
  const [isOpen, setIsOpen] = useState(false)
  const payment = waiting?.find((each) => each.subject_id === subjectId)

  if (!payment) return null
  return (
    <>
      <Button size="sm" className="self-start" onClick={() => setIsOpen(true)}>
        <ReceiptTextIcon aria-hidden="true" />
        {t('Review the receipt')}
      </Button>
      {isOpen && <PaymentDrawer payment={payment} onClose={() => setIsOpen(false)} />}
    </>
  )
}
