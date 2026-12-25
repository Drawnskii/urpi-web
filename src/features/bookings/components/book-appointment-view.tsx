import { useQuery } from '@tanstack/react-query'
import { useId, useState } from 'react'

import { ClientPicker, NewClientForm, type Client } from '@/features/clients'
import { DialogView } from '@/shared/components/dialog-view'
import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Textarea } from '@/shared/components/ui/textarea'
import { t } from '@/shared/i18n'

import { useBookAppointment } from '../api/booking-mutations'
import { bookingQueries } from '../api/booking-queries'
import { APPOINTMENT_NOTES_MAX_LENGTH, type Appointment } from '../model/booking'
import { FreeTimes } from './free-times'

interface BookAppointmentViewProps {
  today: string // in the business's zone
  initialDay?: string // the day picked on the calendar
  initialTime?: string // HH:MM:SS, taken only if it is one of the free times
  onClose: () => void
  onBooked: (appointment: Appointment) => void
}

// What the "New appointment" dialog holds: a member books a client by hand (a phone call, a walk-in) at a time the
// business has free. The same rules as the assistant's booking, so the two never double book. The picker adds a
// prospect when the client never wrote
export function BookAppointmentView({ today, initialDay, initialTime, onClose, onBooked }: BookAppointmentViewProps) {
  const id = useId()
  const [picked, setPicked] = useState<Client | null>(null)
  const [isAddingClient, setIsAddingClient] = useState(false) // the dialog shows the prospect's form in its place
  const [serviceId, setServiceId] = useState<string>()
  const [day, setDay] = useState(initialDay ?? today)
  const [chosenTime, setTime] = useState(initialTime)
  const [notes, setNotes] = useState('')
  const [formError, setFormError] = useState<string>()
  const { data: services, isError: servicesFailed } = useQuery(bookingQueries.services())
  const book = useBookAppointment()
  const service = serviceId ?? services?.[0]?.id
  // The same read as the free times below: a time that isn't one of them (picked on the calendar, or just taken) is
  // not a choice
  const { data: free } = useQuery({
    ...bookingQueries.availability(day, service ?? ''),
    enabled: Boolean(day && service),
  })
  const time = chosenTime && free?.times.includes(chosenTime) ? chosenTime : undefined

  function handleSubmit() {
    if (!picked) return setFormError(t('Choose who the appointment is for'))
    if (!service) return setFormError(t('Choose a service'))
    if (!time) return setFormError(t('Choose a free time'))
    setFormError(undefined)
    book.mutate(
      { client_id: picked.id, service_id: service, day, start: time, notes: notes.trim() || null },
      {
        onSuccess: onBooked,
        onError: (error) => {
          setFormError(error.message)
          setTime(undefined) // the times offered are read again: the one chosen may be gone
        },
      },
    )
  }

  if (isAddingClient) {
    return (
      <NewClientForm
        onBack={() => setIsAddingClient(false)}
        onCancel={() => setIsAddingClient(false)}
        onAdded={(client) => {
          setPicked(client)
          setIsAddingClient(false)
        }}
      />
    )
  }

  return (
    <DialogView
      title={t('New appointment')}
      description={t('Book a client at a time the business has free: the same times the assistant offers.')}
      onCancel={onClose}
      error={formError}
      submit={{
        label: t('Book'),
        pendingLabel: t('Booking…'),
        isPending: book.isPending,
        onSubmit: handleSubmit,
      }}
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-client`}>{t('Client')}</Label>
        <ClientPicker
          id={`${id}-client`}
          value={picked}
          onChange={setPicked}
          onAddProspect={() => setIsAddingClient(true)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-service`}>{t('Service')}</Label>
        {servicesFailed ? (
          <p role="alert" className="text-body-sm text-destructive">
            {t('The services could not be loaded.')}
          </p>
        ) : services && services.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">
            {t('The business has no services to book yet: a service needs a duration.')}
          </p>
        ) : (
          <Select
            value={service ?? ''}
            onValueChange={(next) => {
              setServiceId(next)
              setTime(undefined)
            }}
            disabled={!services}
          >
            <SelectTrigger id={`${id}-service`} className="w-full">
              <SelectValue placeholder={t('Loading…')} />
            </SelectTrigger>
            <SelectContent>
              {services?.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {t('{name} · {duration_minutes} min', { name: option.name, duration_minutes: option.duration_minutes })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      <FreeTimes
        day={day}
        serviceId={service}
        time={time}
        minDay={today}
        onDayChange={(next) => {
          setDay(next)
          setTime(undefined)
        }}
        onTimeChange={setTime}
      />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-notes`}>{t('Notes (optional)')}</Label>
        <Textarea
          id={`${id}-notes`}
          value={notes}
          maxLength={APPOINTMENT_NOTES_MAX_LENGTH}
          onChange={(event) => setNotes(event.target.value)}
        />
      </div>
    </DialogView>
  )
}
