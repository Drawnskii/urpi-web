import type { Result } from '../model/result'
import { CLIENTS } from './clients'

const [nexo, kinetix, apex, alba, , pulse, , hearthstone] = CLIENTS

// TODO: placeholders, every number and story is made up. Replace with each client's measured results, with
// their permission, before publishing
export const RESULTS: Result[] = [
  {
    id: 'result-nexo-dental',
    client: nexo,
    service: 'Appointments',
    stats: [
      { value: '+38%', label: 'appointments booked' },
      { value: '1 in 3', label: 'booked after closing' },
      { value: '12 h', label: 'saved every week' },
    ],
    caseStudy: 'Calls went unanswered while the team was with patients. Urpi now offers the free times in the chat and books the visit, day or night.',
  },
  {
    id: 'result-kinetix-pilates',
    client: kinetix,
    service: 'Classes and Courses',
    stats: [
      { value: '94%', label: 'of class seats filled' },
      { value: '3 min', label: 'from question to enrolled' },
      { value: '0', label: 'waitlists kept by hand' },
    ],
    caseStudy: 'Seats and waitlists lived in a notebook. Urpi enrolls students from the chat and offers a freed seat to the next one in line.',
  },
  {
    id: 'result-hearthstone-bakery',
    client: hearthstone,
    service: 'Orders',
    stats: [
      { value: '2x', label: 'more orders in December' },
      { value: '98%', label: 'complete on the first try' },
      { value: '24/7', label: 'taking orders' },
    ],
    caseStudy: 'Orders arrived in pieces across long chats. Urpi asks for the date, flavor and size, then confirms the whole order.',
  },
  {
    id: 'result-alba-vet',
    client: alba,
    service: 'Client Support',
    stats: [
      { value: '8 s', label: 'to the first answer' },
      { value: '7 in 10', label: 'chats solved alone' },
      { value: '1 tap', label: 'to take over a chat' },
    ],
    caseStudy: 'Prices and hours took up the front desk. Urpi answers them, and hands urgent cases to the veterinarian with an alert.',
  },
  {
    id: 'result-apex-auto',
    client: apex,
    service: 'Sales Leads',
    stats: [
      { value: '+52%', label: 'leads followed up' },
      { value: '100%', label: 'of inquiries saved' },
      { value: '2 days', label: 'faster to a quote' },
    ],
    caseStudy: 'Inquiries got buried under new messages. Urpi saves each one with the car details and keeps it moving until the quote.',
  },
  {
    id: 'result-pulse-dance',
    client: pulse,
    service: 'Payments',
    stats: [
      { value: '6 h', label: 'less checking receipts a week' },
      { value: '-40%', label: 'late payments' },
      { value: '1 list', label: 'of who has paid' },
    ],
    caseStudy: 'Matching transfer receipts to students took hours. Urpi reads each receipt and leaves it ready for the director to confirm.',
  },
]
