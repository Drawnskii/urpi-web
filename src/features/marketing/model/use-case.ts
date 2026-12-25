import { t } from '@/shared/i18n'

export type UseCaseId = 'client-support' | 'bookings' | 'orders' | 'enrollments' | 'payments' | 'leads'

export interface UseCase {
  /** Its address on the page: the header's Features menu links to it */
  id: UseCaseId
  title: string
  /** What the agent gets done, in about 50 characters */
  outcome: string
  action: string
  /** What the visitor's WhatsApp opens with, so the chat starts knowing what they came for */
  message: string
}

export const USE_CASES: UseCase[] = [
  {
    id: 'client-support',
    title: t('Client Support'),
    outcome: t('Answers prices, hours and questions 24/7.'),
    action: t('Automate support'),
    message: t('Hi! I would like Urpi to answer my clients.'),
  },
  {
    id: 'bookings',
    title: t('Appointments'),
    outcome: t('Offers your free times and books the visit.'),
    action: t('Automate bookings'),
    message: t('Hi! I would like Urpi to book appointments for my business.'),
  },
  {
    id: 'orders',
    title: t('Orders'),
    outcome: t('Takes the order and confirms every detail.'),
    action: t('Automate orders'),
    message: t('Hi! I would like Urpi to take orders for my business.'),
  },
  {
    id: 'enrollments',
    title: t('Classes and Courses'),
    outcome: t('Enrolls students and keeps the waitlist.'),
    action: t('Fill your classes'),
    message: t('Hi! I would like Urpi to enroll students in my classes.'),
  },
  {
    id: 'payments',
    title: t('Payments'),
    outcome: t('Reads transfer receipts. You confirm them.'),
    action: t('Collect payments'),
    message: t('Hi! I would like Urpi to collect payments from my clients.'),
  },
  {
    id: 'leads',
    title: t('Sales Leads'),
    outcome: t('Saves every lead and keeps it moving.'),
    action: t('Capture leads'),
    message: t('Hi! I would like Urpi to capture leads for my business.'),
  },
]
