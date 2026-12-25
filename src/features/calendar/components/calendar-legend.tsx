import { TONE_LABELS, type AppointmentTone } from '@/features/bookings'
import { t } from '@/shared/i18n'

import { TONE_COLORS } from '../model/calendar-events'

// What the colors and shapes stand for: an appointment is filled with its status, a class is a card with a stripe of
// its class type
export function CalendarLegend({ appointments, classes }: { appointments: boolean; classes: boolean }) {
  return (
    <ul aria-label={t('Legend')} className="flex-row flex-wrap gap-x-4 gap-y-1 font-mono text-caption text-muted-foreground">
      {appointments &&
        (Object.keys(TONE_LABELS) as AppointmentTone[]).map((tone) => (
          <li key={tone} className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-sm" style={{ background: TONE_COLORS[tone].color }} />
            {TONE_LABELS[tone]}
          </li>
        ))}
      {classes && (
        <>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-sm border border-l-4 border-l-chart-1" />
            {t('Class (stripe: its type)')}
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-sm border border-dashed border-muted-foreground" />
            {t('Class with no one yet')}
          </li>
        </>
      )}
    </ul>
  )
}
