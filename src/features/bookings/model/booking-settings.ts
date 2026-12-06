// Mirrors BookingSettingsOut / BookingSettingsIn (GET and PUT /bookings/settings): the whole settings, always
export interface BookingSettings {
  several_appointments_per_day: boolean // a client may hold more than one appointment on the same day
  auto_accept_orders: boolean // a placed order is accepted at once, with no member's step
  confirmation_deadline_minutes: number // before the start: an appointment still unconfirmed is marked as not answered
}

// The backend's default, until its answer comes
export const DEFAULT_DEADLINE_MINUTES = 60

// Up to the backend's limit (24 h); 0 is the start itself
const DEADLINE_CHOICES = [0, 30, 60, 120, 180, 360, 720, 24 * 60]

// "At the start", "30 minutes before", "2 hours before", "1 hour 30 minutes before"
function deadlineLabel(minutes: number) {
  if (minutes === 0) return 'At the start'
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  const parts = [hours > 0 && `${hours} ${hours === 1 ? 'hour' : 'hours'}`, rest > 0 && `${rest} minutes`]
  return `${parts.filter(Boolean).join(' ')} before`
}

// What the choice offers: the usual ones, and the business's own when it isn't one of them (set by another way)
export function deadlineChoices(current: number) {
  const all = DEADLINE_CHOICES.includes(current) ? DEADLINE_CHOICES : [...DEADLINE_CHOICES, current].sort((a, b) => a - b)
  return all.map((minutes) => ({ value: String(minutes), label: deadlineLabel(minutes) }))
}
