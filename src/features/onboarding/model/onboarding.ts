// The checklist a new business's owner follows until its agent answers (GET /onboarding). The backend says which
// steps are done, from what the business has really set up
import type { BusinessType } from '@/features/tenants'
import { t } from '@/shared/i18n'

export type OnboardingStepKey =
  | 'BUSINESS'
  | 'WHATSAPP'
  | 'PAYMENT_METHOD'
  | 'KNOWLEDGE'
  | 'TRY_AGENT'
  | 'NOTIFICATIONS'
  | 'GO_LIVE'
  | 'INVITE_TEAM'

export type OnboardingTask = 'CATALOG' | 'HOURS' | 'FAQS' | 'TEST_CHAT' | 'PHONE'

// Mirrors OnboardingStepOut
export interface OnboardingStep {
  step: OnboardingStepKey
  outcome: 'DONE' | 'SKIPPED' | null // null: still to do
  optional: boolean
  missing: OnboardingTask[]
}

// Mirrors OnboardingOut
export interface Onboarding {
  complete: boolean
  steps: OnboardingStep[] // in the order to do them
}

// What each step says, and the page where it's done
export const ONBOARDING_STEPS = {
  BUSINESS: {
    title: t('Create your business'),
    description: t('Its name, its type and its time zone.'),
    to: '/business',
    action: t('Open your business'),
  },
  WHATSAPP: {
    title: t('Connect your WhatsApp number'),
    description: t('Through Meta, in a few minutes. Your clients keep writing to the same number.'),
    to: '/whatsapp',
    action: t('Connect your number'),
  },
  PAYMENT_METHOD: {
    title: t('Add a payment method at Meta'),
    description: t('WhatsApp bills you directly for templates and for messages past its free 1,000 a month.'),
    to: '/whatsapp',
    action: t('Add a payment method'),
  },
  KNOWLEDGE: {
    title: t('Teach the agent'),
    description: t('The agent answers only with what you tell it.'),
    to: '/knowledge',
    action: t('Teach the agent'),
  },
  TRY_AGENT: {
    title: t('Try it'),
    description: t('See how it answers before your clients do.'),
    to: '/agent',
    action: t('Open the test chat'),
  },
  NOTIFICATIONS: {
    title: t('Turn on notifications'),
    description: t('Get told when a client needs you, with Urpi closed: push on this device or a WhatsApp alert.'),
    to: '/notifications',
    action: t('Turn them on'),
  },
  GO_LIVE: {
    title: t('Turn the agent on'),
    description: t('From then on it answers your clients, always or only while you are closed.'),
    to: '/agent',
    action: t('Turn it on'),
  },
  INVITE_TEAM: {
    title: t('Invite your team'),
    description: t('Whoever answers with you signs in with their own email.'),
    to: '/business',
    action: t('Invite someone'),
  },
} as const satisfies Record<OnboardingStepKey, { title: string; description: string; to: string; action: string }>

export const ONBOARDING_TASKS: Record<OnboardingTask, string> = {
  CATALOG: t('Add your products or services, or upload your menu or price list'),
  HOURS: t('Set your opening hours'),
  FAQS: t('Answer 3 questions your clients often ask'),
  TEST_CHAT: t('Write to it in the test chat'),
  PHONE: t('Send a message to your number from your own phone'),
}

// Where to start with the questions and answers, by what the business does
export const FAQ_EXAMPLES: Record<BusinessType, string[]> = {
  APPOINTMENTS: [t('Where are you, and is there parking?'), t('How do I book?'), t('What if I need to cancel?')],
  ORDERS: [t('Do you deliver, and what does it cost?'), t('How can I pay?'), t('How long does an order take?')],
  CLASSES: [t('Can I try a class first?'), t('What should I bring?'), t('What if I miss a class?')],
  MIXED: [t('Where are you?'), t('How can I pay?'), t('What if I need to cancel?')],
}

// The one to do now: the first neither done nor skipped
export function currentStep(steps: OnboardingStep[]) {
  return steps.find((each) => each.outcome === null)
}
