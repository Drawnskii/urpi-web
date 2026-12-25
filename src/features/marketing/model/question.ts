import { t } from '@/shared/i18n'

export interface Question {
  id: string
  question: string
  /** One line, straight to the point: about 40 characters, one line on a phone too */
  answer: string
}

/** What a business owner asks before signing up, the most likely first. What they claim is the product's and the terms' */
export const QUESTIONS: Question[] = [
  {
    id: 'price',
    question: t('How much does it cost?'),
    answer: t('$20 a month, tax included. 1,000 replies.'),
  },
  {
    id: 'number',
    question: t('Can I keep my WhatsApp number?'),
    answer: t('Yes. You reply from Urpi, not the app.'),
  },
  {
    id: 'meta-fees',
    question: t('Does WhatsApp charge extra?'),
    answer: t('Past 1,000 a month, and for templates.'),
  },
  {
    id: 'unknown',
    question: t('What if Urpi doesn’t know?'),
    answer: t('It hands the chat to your team.'),
  },
  {
    id: 'setup',
    question: t('Do I need technical skills?'),
    answer: t('No. Or we set it up for a one-time $10.'),
  },
  {
    id: 'cancel',
    question: t('Can I cancel anytime?'),
    answer: t('Yes, anytime, with no penalty.'),
  },
]
