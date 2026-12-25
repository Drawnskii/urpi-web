import { useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { t } from '@/shared/i18n'
import { isAmount, normalizeAmount } from '@/shared/lib'

import { useChangeOrderCharges } from '../api/booking-mutations'
import type { Order } from '../model/booking'

interface OrderChargesDialogProps {
  order: Order
  onClose: () => void
}

// What the business adds to an order or takes off it, while it waits to be accepted
export function OrderChargesDialog({ order, onClose }: OrderChargesDialogProps) {
  const change = useChangeOrderCharges()
  const [fee, setFee] = useState(order.delivery_fee)
  const [discount, setDiscount] = useState(order.discount)
  const [formError, setFormError] = useState<string>()

  function handleSubmit() {
    const charges = { delivery_fee: normalizeAmount(fee) || '0', discount: normalizeAmount(discount) || '0' }
    if (!Object.values(charges).every(isAmount)) return setFormError(t('Amounts like 2.50, or 0'))
    setFormError(undefined)
    change.mutate({ orderId: order.id, charges }, { onSuccess: onClose })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !change.isPending && onClose()}>
      <DialogContent>
        <DialogView
          title={t('Delivery fee and discount')}
          description={t('{order_number}. The client is not messaged: tell them the new total in the chat.', { order_number: order.order_number })}
          onCancel={onClose}
          error={formError ?? change.error?.message}
          submit={{ label: t('Save'), pendingLabel: t('Saving…'), isPending: change.isPending, onSubmit: handleSubmit }}
        >
          <div className="flex flex-col gap-3">
            {order.fulfillment === 'DELIVERY' && (
              <FormField id="order-fee" label={t('Delivery fee')}>
                <Input id="order-fee" inputMode="decimal" value={fee} onChange={(event) => setFee(event.target.value)} />
              </FormField>
            )}
            <FormField id="order-discount" label={t('Discount')}>
              <Input
                id="order-discount"
                inputMode="decimal"
                value={discount}
                onChange={(event) => setDiscount(event.target.value)}
              />
            </FormField>
          </div>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
