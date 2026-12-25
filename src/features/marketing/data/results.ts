import { t } from '@/shared/i18n'

import type { Result } from '../model/result'
import { CLIENTS } from './clients'

const [nexo, kinetix, apex, alba, , pulse, , hearthstone] = CLIENTS

// TODO: placeholders, every number and story is made up. Replace with each client's measured results, with
// their permission, before publishing
export const RESULTS: Result[] = [
  {
    id: 'result-nexo-dental',
    client: nexo,
    service: t('Appointments'),
    stats: [
      { value: '+38%', label: t('appointments booked') },
      { value: t('1 in 3'), label: t('booked after closing') },
      { value: '12 h', label: t('saved every week') },
    ],
    caseStudy: t('Calls went unanswered while the team was with patients. Urpi now offers the free times in the chat and books the visit, day or night.'),
  },
  {
    id: 'result-kinetix-pilates',
    client: kinetix,
    service: t('Classes and Courses'),
    stats: [
      { value: '94%', label: t('of class seats filled') },
      { value: '3 min', label: t('from question to enrolled') },
      { value: '0', label: t('waitlists kept by hand') },
    ],
    caseStudy: t('Seats and waitlists lived in a notebook. Urpi enrolls students from the chat and offers a freed seat to the next one in line.'),
  },
  {
    id: 'result-hearthstone-bakery',
    client: hearthstone,
    service: t('Orders'),
    stats: [
      { value: '2x', label: t('more orders in December') },
      { value: '98%', label: t('complete on the first try') },
      { value: '24/7', label: t('taking orders') },
    ],
    caseStudy: t('Orders arrived in pieces across long chats. Urpi asks for the date, flavor and size, then confirms the whole order.'),
  },
  {
    id: 'result-alba-vet',
    client: alba,
    service: t('Client Support'),
    stats: [
      { value: '8 s', label: t('to the first answer') },
      { value: t('7 in 10'), label: t('chats solved alone') },
      { value: t('1 tap'), label: t('to take over a chat') },
    ],
    caseStudy: t('Prices and hours took up the front desk. Urpi answers them, and hands urgent cases to the veterinarian with an alert.'),
  },
  {
    id: 'result-apex-auto',
    client: apex,
    service: t('Sales Leads'),
    stats: [
      { value: '+52%', label: t('leads followed up') },
      { value: '100%', label: t('of inquiries saved') },
      { value: t('2 days'), label: t('faster to a quote') },
    ],
    caseStudy: t('Inquiries got buried under new messages. Urpi saves each one with the car details and keeps it moving until the quote.'),
  },
  {
    id: 'result-pulse-dance',
    client: pulse,
    service: t('Payments'),
    stats: [
      { value: '6 h', label: t('less checking receipts a week') },
      { value: '-40%', label: t('late payments') },
      { value: t('1 list'), label: t('of who has paid') },
    ],
    caseStudy: t('Matching transfer receipts to students took hours. Urpi reads each receipt and leaves it ready for the director to confirm.'),
  },
]
