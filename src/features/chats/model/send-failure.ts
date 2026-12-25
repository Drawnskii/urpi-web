// Why a message of ours failed, as the member reads it, and what they can do about it. The reasons
// are the backend's (SendFailure); which ones may be sent again is its rule too
import { t } from '@/shared/i18n'

import type { Message, SendFailure } from './chat'

// retry: send the same text again. template: choose one and send it. The others lead to the page
// that fixes it
export type FailureAction = 'retry' | 'template' | 'payment' | 'number' | 'templates'

interface FailureNotice {
  reason: string
  action?: FailureAction
}

// REJECTED isn't here: its words carry Meta's code
const NOTICES: Record<Exclude<SendFailure, 'REJECTED'>, FailureNotice> = {
  OUTSIDE_WINDOW: {
    reason: t('Not delivered: this client last wrote over 24 hours ago. Only a template reaches them.'),
    action: 'template',
  },
  PAYMENT_METHOD: { reason: t('Not delivered: WhatsApp couldn\'t bill your business.'), action: 'payment' },
  UNDELIVERABLE: {
    reason: t('Not delivered: this number can\'t receive it. It may not be on WhatsApp, or needs to update it.'),
  },
  MARKETING_STOPPED: { reason: t('Not delivered: this client stopped your marketing messages.') },
  MARKETING_LIMITED: {
    reason: t('Not delivered: WhatsApp limits how many marketing messages a person gets. Try another day.'),
  },
  SUSPENDED: { reason: t('Not sent: the account is read-only, its plan lapsed or Urpi suspended it.') },
  SPAM_LIMITED: {
    reason:
      t('Not delivered: WhatsApp is limiting your number because messages were blocked or reported. Check its quality in WhatsApp Manager.'),
  },
  TEMPLATE: { reason: t('Not delivered: WhatsApp refused this template.'), action: 'templates' },
  NOT_CONNECTED: { reason: t('Not delivered: WhatsApp isn\'t accepting your number\'s connection.'), action: 'number' },
  NO_RECIPIENT: { reason: t('Not delivered: this client was deleted.') },
  RATE_LIMITED: { reason: t('Not sent: too many messages in a short time.'), action: 'retry' },
  UNAVAILABLE: { reason: t('Not sent: WhatsApp couldn\'t be reached.'), action: 'retry' },
  OUTCOME_UNKNOWN: {
    reason: t('WhatsApp didn\'t confirm this one, so it may have arrived. Ask the client before sending it again.'),
  },
}

// undefined for a message that didn't fail. A reason this list doesn't name yet (a newer backend)
// reads as a plain refusal. A template isn't sent again as it is: it's chosen afresh, which checks
// it may still go
export function failureNotice({
  type,
  failure_reason,
  failure_code,
}: Pick<Message, 'type' | 'failure_reason' | 'failure_code'>): FailureNotice | undefined {
  if (failure_reason === null) return undefined
  if (failure_reason === 'REJECTED' || !(failure_reason in NOTICES)) {
    const code = failure_code === null ? '' : ` (error ${failure_code})`
    return { reason: t('Not delivered: WhatsApp refused it{code}.', { code }) }
  }
  const notice = NOTICES[failure_reason]
  return notice.action === 'retry' && type === 'TEMPLATE' ? { ...notice, action: 'template' } : notice
}
