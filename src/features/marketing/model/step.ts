import { t } from '@/shared/i18n'

export type StepId = 'connect' | 'teach' | 'try' | 'live'

export interface Step {
  id: StepId
  title: string
  /** What happens in it and what it spares the visitor, in about 40 characters */
  description: string
}

/** From a WhatsApp number to an agent that answers, in order: the same path the app's setup checklist follows */
export const STEPS: Step[] = [
  {
    id: 'connect',
    title: t('Connect WhatsApp'),
    description: t('It takes minutes. You keep your number.'),
  },
  {
    id: 'teach',
    title: t('Teach It Your Business'),
    description: t('Upload your menu, prices and hours.'),
  },
  {
    id: 'try',
    title: t('Try It First'),
    description: t('Chat as a client. Nothing is sent.'),
  },
  {
    id: 'live',
    title: t('Turn It On'),
    description: t('All day, or only while you are closed.'),
  },
]
