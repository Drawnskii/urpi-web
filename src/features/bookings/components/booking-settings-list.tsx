import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { toast } from 'sonner'

import { useCurrentTenant } from '@/features/tenants'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Switch } from '@/shared/components/ui/switch'

import { useChangeBookingSettings } from '../api/booking-mutations'
import { bookingQueries } from '../api/booking-queries'
import { DEFAULT_DEADLINE_MINUTES, deadlineChoices, type BookingSettings } from '../model/booking-settings'

// How the business takes bookings: each setting belongs to a module and shows while the business has it on. A change
// sends the other settings as the server last said them (the backend takes them whole)
export function BookingSettingsList() {
  const tenant = useCurrentTenant()
  const { data: settings, isError } = useQuery(bookingQueries.settings())
  const change = useChangeBookingSettings()
  // While it saves, the controls show what was asked
  const shown = change.isPending ? change.variables : settings
  const hasAppointments = tenant?.modules.includes('APPOINTMENTS') ?? false
  const deadline = shown?.confirmation_deadline_minutes ?? DEFAULT_DEADLINE_MINUTES
  const hasOrders = tenant?.modules.includes('ORDERS') ?? false

  if (isError) return <p className="text-body-sm text-muted-foreground">The settings didn’t load. Try again in a moment.</p>

  function save(changes: Partial<BookingSettings>) {
    if (settings) change.mutate({ ...settings, ...changes }, { onError: (error) => toast.error(error.message) })
  }

  const disabled = !settings || change.isPending

  return (
    <ul className="flex flex-col gap-2">
      {hasAppointments && (
        <>
          <Setting
            label="Several appointments a day"
            hint="A client can book more than one appointment on the same day. Off: they keep one a day."
          >
            <Switch
              aria-label="Several appointments a day"
              checked={shown?.several_appointments_per_day ?? false}
              disabled={disabled}
              onCheckedChange={(several_appointments_per_day) => save({ several_appointments_per_day })}
            />
          </Setting>
          <Setting
            label="Clients confirm they’re coming by"
            hint="Clients are asked to confirm. One who hasn’t by then shows “Did not answer: you may call them”; their time stays taken."
          >
            <Select
              value={String(deadline)}
              disabled={disabled}
              onValueChange={(minutes) => save({ confirmation_deadline_minutes: Number(minutes) })}
            >
              <SelectTrigger aria-label="Clients confirm they’re coming by" className="w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {deadlineChoices(deadline).map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Setting>
        </>
      )}
      {hasOrders && (
        <Setting
          label="Accept orders at once"
          hint="A placed order is accepted without anyone looking at it. Off: a member accepts or rejects each one."
        >
          <Switch
            aria-label="Accept orders at once"
            checked={shown?.auto_accept_orders ?? false}
            disabled={disabled}
            onCheckedChange={(auto_accept_orders) => save({ auto_accept_orders })}
          />
        </Setting>
      )}
    </ul>
  )
}

function Setting({ label, hint, children }: { label: string; hint: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3 rounded-lg border p-3">
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="text-body font-medium">{label}</h3>
        <p className="text-body-sm text-muted-foreground">{hint}</p>
      </div>
      {children}
    </li>
  )
}
