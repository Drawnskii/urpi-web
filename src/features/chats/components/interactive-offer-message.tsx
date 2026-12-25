import { ReplyIcon } from 'lucide-react'

import { t } from '@/shared/i18n'

import type { InteractiveOffer } from '../model/chat'
import { FormattedText } from './formatted-text'

interface InteractiveOfferMessageProps {
  offer: InteractiveOffer
}

// The button the client was offered, as their phone shows it. Read-only: only they can tap it
export function InteractiveOfferMessage({ offer }: InteractiveOfferMessageProps) {
  return (
    <div className="flex min-w-48 flex-col gap-2">
      <FormattedText text={offer.body} />
      {/* A line across the bubble, as WhatsApp draws it */}
      <p className="flex items-center justify-center gap-1.5 border-t border-current/20 pt-1.5 text-body-sm font-medium">
        <ReplyIcon aria-hidden="true" className="size-4 shrink-0" />
        <span className="sr-only">{t('Button offered:')}</span>
        <span className="min-w-0 wrap-anywhere">{offer.title}</span>
      </p>
    </div>
  )
}
