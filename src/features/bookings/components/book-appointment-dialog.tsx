import { useQuery } from '@tanstack/react-query'
import { PlusIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { toast } from 'sonner'

import { ClientPicker, NewClientForm, type Client } from '@/features/clients'
import { DialogView } from '@/shared/components/dialog-view'
import { Button } from '@/shared/components/ui/button'
import { Dialog, DialogContent, DialogTrigger } from '@/shared/components/ui/dialog'
import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Textarea } from '@/shared/components/ui/textarea'

import { useBookAppointment } from '../api/booking-mutations'
import { bookingQueries } from '../api/booking-queries'
import { APPOINTMENT_NOTES_MAX_LENGTH, type Appointment } from '../model/booking'
import { FreeTimes } from './free-times'

interface BookAppointmentDialogProps {
  today: string // in the business's zone
  onBooked: (appointment: Appointment) => void
}

// "New appointment": a member books a client by hand (a phone call, a walk-in) at a time the business has free. The
// same rules as the assistant's booking, so the two never double book. The picker adds a prospect when the client
// never wrote
export function BookAppointmentDialog({ today, onBooked }: BookAppointmentDialogProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon aria-hidden="true" />
          New appointment
        </Button>
      </DialogTrigger>
      <DialogContent>
        {/* Its own state is thrown away with the dialog's content: the next one starts empty */}
        <BookAppointmentView
          today={today}
          onClose={() => setIsOpen(false)}
          onBooked={(appointment) => {
            setIsOpen(false)
            toast.success('Appointment booked')
            onBooked(appointment)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

interface BookAppointmentViewProps extends BookAppointmentDialogProps {
  onClose: () => void
}

function BookAppointmentView({ today, onClose, onBooked }: BookAppointmentViewProps) {
  const id = useId()
  const [picked, setPicked] = useState<Client | null>(null)
  const [isAddingClient, setIsAddingClient] = useState(false) // the dialog shows the prospect's form in its place
  const [serviceId, setServiceId] = useState<string>()
  const [day, setDay] = useState(today)
  const [time, setTime] = useState<string>()
  const [notes, setNotes] = useState('')
  const [formError, setFormError] = useState<string>()
  const { data: services, isError: servicesFailed } = useQuery(bookingQueries.services())
  const book = useBookAppointment()
  const service = serviceId ?? services?.[0]?.id

  function handleSubmit() {
    if (!picked) return setFormError('Choose who the appointment is for')
    if (!service) return setFormError('Choose a service')
    if (!time) return setFormError('Choose a free time')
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
      title="New appointment"
      description="Book a client at a time the business has free: the same times the assistant offers."
      onCancel={onClose}
      error={formError}
      submit={{
        label: 'Book',
        pendingLabel: 'Booking…',
        isPending: book.isPending,
        onSubmit: handleSubmit,
      }}
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-client`}>Client</Label>
        <ClientPicker
          id={`${id}-client`}
          value={picked}
          onChange={setPicked}
          onAddProspect={() => setIsAddingClient(true)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-service`}>Service</Label>
        {servicesFailed ? (
          <p role="alert" className="text-body-sm text-destructive">
            The services could not be loaded.
          </p>
        ) : services && services.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">
            The business has no services to book yet: a service needs a duration.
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
              <SelectValue placeholder="Loading…" />
            </SelectTrigger>
            <SelectContent>
              {services?.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {option.name} · {option.duration_minutes} min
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
        <Label htmlFor={`${id}-notes`}>Notes (optional)</Label>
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
