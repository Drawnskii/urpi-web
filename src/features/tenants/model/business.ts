import { t } from '@/shared/i18n'

// The app's side of the backend's registry (app/core/domain/business.py): how each kind of business
// and each module is named. Which modules a type turns on, and each module's tools, are the backend's

export type BusinessType = 'APPOINTMENTS' | 'ORDERS' | 'CLASSES' | 'MIXED'

export type BusinessModule = 'APPOINTMENTS' | 'ORDERS' | 'CLASSES' | 'CRM'

// Mirrors BusinessOut: what PUT /business/type and /business/modules/{module} answer
export interface Business {
  business_type: BusinessType
  modules: BusinessModule[] // the ones switched on
}

export const BUSINESS_TYPES: { value: BusinessType; label: string; examples: string }[] = [
  { value: 'APPOINTMENTS', label: t('Appointments'), examples: t('Salon, clinic, workshop, consultant') },
  { value: 'ORDERS', label: t('Orders'), examples: t('Bakery, restaurant, store, catering') },
  { value: 'CLASSES', label: t('Classes and courses'), examples: t('Academy, language school, gym, music lessons') },
  { value: 'MIXED', label: t('Mixed'), examples: t('Several of these, like a spa that sells products') },
]

export const BUSINESS_MODULES: { value: BusinessModule; label: string; description: string }[] = [
  {
    value: 'APPOINTMENTS',
    label: t('Appointments'),
    description: t('The agent offers free times, books, moves and cancels appointments.'),
  },
  { value: 'ORDERS', label: t('Orders'), description: t('The agent takes orders, and changes or cancels them.') },
  {
    value: 'CLASSES',
    label: t('Classes and courses'),
    description: t('Timetables, plans and enrollments. Coming soon: the agent can’t manage them yet.'),
  },
  { value: 'CRM', label: 'CRM', description: t('A board of your chances of a sale: the agent opens and moves them.') },
]
