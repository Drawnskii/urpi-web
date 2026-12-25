import { ArrowRightIcon } from 'lucide-react'

import { Button } from '@/shared/components/ui/button'
import { WhatsAppButton } from '@/shared/components/whatsapp-button'
import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

interface ContactActionsProps {
  connectHref: string
  /** The WhatsApp number to write to, as it is read: "+593 …" */
  contactPhone: string
  className?: string
}

/** The two ways to start: connect a WhatsApp, or write to us on the number shown */
export function ContactActions({ connectHref, contactPhone, className }: ContactActionsProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-3', className)}>
      <Button asChild size="lg" variant="secondary">
        <a href={connectHref}>
          {t('Connect your WhatsApp')}
          <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
        </a>
      </Button>

      <WhatsAppButton variant="outline" phone={contactPhone}>
        {contactPhone}
      </WhatsAppButton>
    </div>
  )
}
