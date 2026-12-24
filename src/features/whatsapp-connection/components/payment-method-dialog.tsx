import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { DialogView } from '@/shared/components/dialog-view'
import { Button } from '@/shared/components/ui/button'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'

import { whatsAppConnectionQueries } from '../api/whatsapp-connection-queries'
import { PaymentMethodCard } from './payment-method-card'

interface PaymentMethodDialogProps {
  title: string
  description: string // why what was asked needs a payment method at Meta
  open: boolean
  onOpenChange: (open: boolean) => void
}

// How to add it: the card with its check, or connecting the number first
export function PaymentMethodDialog({ title, description, open, onOpenChange }: PaymentMethodDialogProps) {
  const { data: connection } = useQuery(whatsAppConnectionQueries.detail())

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] grid-cols-1 overflow-y-auto sm:max-w-md">
        <DialogView title={title} description={description} onCancel={() => onOpenChange(false)}>
          <PaymentMethodCard />
          {connection && connection.status !== 'ACTIVE' && (
            <Button asChild variant="outline">
              <Link to="/whatsapp">Connect your number</Link>
            </Button>
          )}
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
