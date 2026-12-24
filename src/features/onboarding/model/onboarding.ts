// The checklist a new business's owner follows until its agent answers (GET /onboarding). The backend says which
// steps are done, from what the business has really set up
import type { BusinessType } from '@/features/tenants'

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
    title: 'Create your business',
    description: 'Its name, its type and its time zone.',
    to: '/business',
    action: 'Open your business',
  },
  WHATSAPP: {
    title: 'Connect your WhatsApp number',
    description: 'Through Meta, in a few minutes. Your clients keep writing to the same number.',
    to: '/whatsapp',
    action: 'Connect your number',
  },
  PAYMENT_METHOD: {
    title: 'Add a payment method at Meta',
    description: 'WhatsApp bills you directly for templates and for messages past its free 1,000 a month.',
    to: '/whatsapp',
    action: 'Add a payment method',
  },
  KNOWLEDGE: {
    title: 'Teach the agent',
    description: 'The agent answers only with what you tell it.',
    to: '/knowledge',
    action: 'Teach the agent',
  },
  TRY_AGENT: {
    title: 'Try it',
    description: 'See how it answers before your clients do.',
    to: '/agent',
    action: 'Open the test chat',
  },
  NOTIFICATIONS: {
    title: 'Turn on notifications',
    description: 'Get told when a client needs you, with Urpi closed: push on this device or a WhatsApp alert.',
    to: '/notifications',
    action: 'Turn them on',
  },
  GO_LIVE: {
    title: 'Turn the agent on',
    description: 'From then on it answers your clients, always or only while you are closed.',
    to: '/agent',
    action: 'Turn it on',
  },
  INVITE_TEAM: {
    title: 'Invite your team',
    description: 'Whoever answers with you signs in with their own email.',
    to: '/business',
    action: 'Invite someone',
  },
} as const satisfies Record<OnboardingStepKey, { title: string; description: string; to: string; action: string }>

export const ONBOARDING_TASKS: Record<OnboardingTask, string> = {
  CATALOG: 'Add your products or services, or upload your menu or price list',
  HOURS: 'Set your opening hours',
  FAQS: 'Answer 3 questions your clients often ask',
  TEST_CHAT: 'Write to it in the test chat',
  PHONE: 'Send a message to your number from your own phone',
}

// Where to start with the questions and answers, by what the business does
export const FAQ_EXAMPLES: Record<BusinessType, string[]> = {
  APPOINTMENTS: ['Where are you, and is there parking?', 'How do I book?', 'What if I need to cancel?'],
  ORDERS: ['Do you deliver, and what does it cost?', 'How can I pay?', 'How long does an order take?'],
  CLASSES: ['Can I try a class first?', 'What should I bring?', 'What if I miss a class?'],
  MIXED: ['Where are you?', 'How can I pay?', 'What if I need to cancel?'],
}

// The one to do now: the first neither done nor skipped
export function currentStep(steps: OnboardingStep[]) {
  return steps.find((each) => each.outcome === null)
}
