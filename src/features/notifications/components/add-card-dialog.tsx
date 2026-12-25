import { useQueryClient } from '@tanstack/react-query'

import { PaymentMethodDialog } from '@/features/whatsapp-connection'
import { t } from '@/shared/i18n'

import { notificationKeys } from '../api/notification-queries'
import { usd } from '../model/whatsapp-alerts'

interface AddCardDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  price: number // US dollars per alert
}

// Why WhatsApp alerts need a payment method at Meta, and how to add it. Closing it reads the
// settings again, as the card may have been found meanwhile
export function AddCardDialog({ open, onOpenChange, price }: AddCardDialogProps) {
  const queryClient = useQueryClient()

  function handleOpenChange(isOpen: boolean) {
    onOpenChange(isOpen)
    if (!isOpen) void queryClient.invalidateQueries({ queryKey: notificationKeys.settings() })
  }

  return (
    <PaymentMethodDialog
      title={t('WhatsApp alerts need a payment method')}
      description={t('WhatsApp charges each alert straight to your business, about {usd}. In-app and push notifications work without it.', { usd: usd(price, 3) })}
      open={open}
      onOpenChange={handleOpenChange}
    />
  )
}
