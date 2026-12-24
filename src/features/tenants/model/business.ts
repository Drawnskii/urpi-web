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
  { value: 'APPOINTMENTS', label: 'Appointments', examples: 'Salon, clinic, workshop, consultant' },
  { value: 'ORDERS', label: 'Orders', examples: 'Bakery, restaurant, store, catering' },
  { value: 'CLASSES', label: 'Classes and courses', examples: 'Academy, language school, gym, music lessons' },
  { value: 'MIXED', label: 'Mixed', examples: 'Several of these, like a spa that sells products' },
]

export const BUSINESS_MODULES: { value: BusinessModule; label: string; description: string }[] = [
  {
    value: 'APPOINTMENTS',
    label: 'Appointments',
    description: 'The agent offers free times, books, moves and cancels appointments.',
  },
  { value: 'ORDERS', label: 'Orders', description: 'The agent takes orders, and changes or cancels them.' },
  {
    value: 'CLASSES',
    label: 'Classes and courses',
    description: 'Timetables, plans and enrollments. Coming soon: the agent can’t manage them yet.',
  },
  { value: 'CRM', label: 'CRM', description: 'A board of your chances of a sale: the agent opens and moves them.' },
]
