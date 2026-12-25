import { t } from '@/shared/i18n'

import type { Testimonial } from '../model/testimonial'

// TODO: placeholders. Replace with real clients' words and names before publishing
export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'nexo-dental',
    quote: t('Patients book at midnight and the appointment is on our calendar when we open.'),
    name: 'Daniela Mora',
    role: t('Owner, Nexo Dental Studio'),
  },
  {
    id: 'kinetix-pilates',
    quote: t('Class spots fill up on their own. I stopped answering the same ten questions every day.'),
    name: 'Andrés Vega',
    role: t('Founder, Kinetix Pilates Club'),
  },
  {
    id: 'apex-auto',
    quote: t('It takes the details of the car before I even pick up the phone. My team just fixes cars.'),
    name: 'Marco Salas',
    role: t('Manager, Apex Auto Works'),
  },
  {
    id: 'alba-vet',
    quote: t('When a case is urgent we get the alert right away and take over the chat in one click.'),
    name: 'Lucía Paredes',
    role: t('Veterinarian, Alba Vet Clinic'),
  },
  {
    id: 'vertex-accounting',
    quote: t('It answers only from what we taught it. In accounting, that matters more than anything.'),
    name: 'Esteban Ruiz',
    role: t('Partner, Vertex Accounting'),
  },
  {
    id: 'pulse-dance',
    quote: t('Parents write on weekends, and now they always get an answer. Enrollment feels easy.'),
    name: 'Camila Torres',
    role: t('Director, Pulse Dance Academy'),
  },
  {
    id: 'horizon-optical',
    quote: t('We kept our number and our clients noticed only one thing: we reply much faster.'),
    name: 'Rafael Cueva',
    role: t('Owner, Horizon Optical'),
  },
  {
    id: 'hearthstone-bakery',
    quote: t('Orders arrive complete, with the date and the flavor. No more scrolling through old chats.'),
    name: 'Sofía Andrade',
    role: t('Baker, Hearthstone Bakery'),
  },
]
