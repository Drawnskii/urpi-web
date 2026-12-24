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
    title: 'Client Support',
    outcome: 'Answers prices, hours and questions 24/7.',
    action: 'Automate support',
    message: 'Hi! I would like Urpi to answer my clients.',
  },
  {
    id: 'bookings',
    title: 'Appointments',
    outcome: 'Offers your free times and books the visit.',
    action: 'Automate bookings',
    message: 'Hi! I would like Urpi to book appointments for my business.',
  },
  {
    id: 'orders',
    title: 'Orders',
    outcome: 'Takes the order and confirms every detail.',
    action: 'Automate orders',
    message: 'Hi! I would like Urpi to take orders for my business.',
  },
  {
    id: 'enrollments',
    title: 'Classes and Courses',
    outcome: 'Enrolls students and keeps the waitlist.',
    action: 'Fill your classes',
    message: 'Hi! I would like Urpi to enroll students in my classes.',
  },
  {
    id: 'payments',
    title: 'Payments',
    outcome: 'Reads transfer receipts. You confirm them.',
    action: 'Collect payments',
    message: 'Hi! I would like Urpi to collect payments from my clients.',
  },
  {
    id: 'leads',
    title: 'Sales Leads',
    outcome: 'Saves every lead and keeps it moving.',
    action: 'Capture leads',
    message: 'Hi! I would like Urpi to capture leads for my business.',
  },
]
