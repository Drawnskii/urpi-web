import {
  BadgeCheckIcon,
  BellRingIcon,
  BookCheckIcon,
  SmartphoneIcon,
  UserCheckIcon,
  type LucideIcon,
} from 'lucide-react'

import { t } from '@/shared/i18n'

export interface ObjectionAnswer {
  id: string
  answer: string
  icon: LucideIcon
}

export const OBJECTIONS: ObjectionAnswer[] = [
  {
    id: 'knowledge-only',
    answer: t('Only answers from your Knowledge. Never guesses.'),
    icon: BookCheckIcon,
  },
  {
    id: 'human-takeover',
    answer: t('One click to take over. Team notes included.'),
    icon: UserCheckIcon,
  },
  {
    id: 'existing-number',
    answer: t('Use your existing number via official Meta signup.'),
    icon: SmartphoneIcon,
  },
  {
    id: 'approved-templates',
    answer: t('Meta-approved templates built right into the chat.'),
    icon: BadgeCheckIcon,
  },
  {
    id: 'urgent-alerts',
    answer: t('Instant alerts on WhatsApp or push.'),
    icon: BellRingIcon,
  },
]
