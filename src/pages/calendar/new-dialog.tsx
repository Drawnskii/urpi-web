import { useState } from 'react'
import { toast } from 'sonner'

import { BookAppointmentView, type OpeningHours } from '@/features/bookings'
import type { CalendarSpan } from '@/features/calendar'
import { SlotView, type Plan, type Timetable } from '@/features/classes'
import { ScheduleOverrideView } from '@/features/tenants'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import { t } from '@/shared/i18n'

import { ClosureImpact } from './closure-impact'

export type NewKind = 'appointment' | 'class' | 'hours'

const KIND_LABELS: Record<NewKind, string> = {
  appointment: t('Appointment'),
  class: t('Class'),
  hours: t('Special hours'),
}

interface NewDialogProps {
  kinds: NewKind[] // what this member may add, never empty
  kind?: NewKind // the one to start on
  span?: CalendarSpan // picked on the calendar
  today: string // in the business's zone
  modules: { appointments: boolean; classes: boolean }
  timetable: Timetable | undefined
  plans: Plan[]
  hours: OpeningHours | undefined
  onBooked: (day: string) => void
  onClose: () => void
}

// "New": one dialog for what the calendar can hold, started from the time picked on it: an appointment, a class, or
// dates with their own hours
export function NewDialog({
  kinds,
  kind: first,
  span,
  today,
  modules,
  timetable,
  plans,
  hours,
  onBooked,
  onClose,
}: NewDialogProps) {
  const [kind, setKind] = useState<NewKind>(first && kinds.includes(first) ? first : kinds[0])
  const timeOfDay = span?.start && span.end ? { start: span.start.slice(0, 5), end: span.end.slice(0, 5) } : undefined

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {/* The tabs give way while a view opened over one of them has its back arrow */}
        {kinds.length > 1 && (
          <Tabs
            value={kind}
            onValueChange={(next) => setKind(next as NewKind)}
            className="pr-8 in-[[data-slot=dialog-content]:has([data-back])]:hidden"
          >
            <TabsList aria-label={t('What to add')}>
              {kinds.map((each) => (
                // The labels wrap on a phone, where the three don't fit beside the dialog's X
                <TabsTrigger key={each} value={each} className="whitespace-normal">
                  {KIND_LABELS[each]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        )}
        {kind === 'appointment' && (
          <BookAppointmentView
            today={today}
            initialDay={span?.day}
            initialTime={span?.start}
            onClose={onClose}
            onBooked={(appointment) => {
              toast.success(t('Appointment booked'))
              onBooked(appointment.day)
              onClose()
            }}
          />
        )}
        {kind === 'class' && timetable && (
          <SlotView
            timetable={timetable}
            plans={plans}
            initial={span && { day: span.day, ...timeOfDay }}
            onClose={onClose}
          />
        )}
        {kind === 'hours' && (
          <ScheduleOverrideView
            today={today}
            day={span?.day}
            // Without opening hours (no appointments) a picked time says nothing about them
            span={hours ? timeOfDay : undefined}
            windowsOn={(day) => hours?.days.find((each) => each.day === day)?.windows}
            renderImpact={(from, to, closed) => (
              <ClosureImpact from={from} to={to} closed={closed} modules={modules} />
            )}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
