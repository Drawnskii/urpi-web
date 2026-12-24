import type { ComponentProps, ReactNode } from 'react'

import { WhatsAppIcon } from '@/shared/components/icons/whatsapp-icon'
import { Button } from '@/shared/components/ui/button'
import { whatsappLink } from '@/shared/lib'

interface WhatsAppButtonProps extends Pick<ComponentProps<typeof Button>, 'className' | 'variant' | 'tabIndex'> {
  /** The number to write to, written any way */
  phone: string
  /** Ready to send when the chat opens */
  message?: string
  children: ReactNode
}

/** A button that opens a WhatsApp chat in a new tab */
export function WhatsAppButton({ phone, message, children, ...props }: WhatsAppButtonProps) {
  return (
    <Button asChild size="lg" {...props}>
      <a href={whatsappLink(phone, message)} target="_blank" rel="noopener noreferrer">
        {children}
        <WhatsAppIcon data-icon="inline-end" aria-hidden="true" />
      </a>
    </Button>
  )
}
