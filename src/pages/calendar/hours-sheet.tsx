import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { PlusIcon, SettingsIcon } from 'lucide-react'

import { BookingSettingsList } from '@/features/bookings'
import { HoursSection, knowledgeQueries } from '@/features/knowledge'
import { ScheduleOverrideList } from '@/features/tenants'
import { Button } from '@/shared/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/components/ui/sheet'

interface HoursSheetProps {
  today: string // in the business's zone
  takesBookings: boolean // appointments or orders: their booking rules
  hasClasses: boolean
  canManageHours: boolean // the week's hours and the dates'
  canManageBusiness: boolean // the booking and class rules
  onAddDates: () => void
  onClassSettings: () => void
  onClose: () => void
}

// Everything that says when and how the business takes people, beside the calendar: the week's hours, the dates that
// differ, the booking rules and the classes'
export function HoursSheet({
  today,
  takesBookings,
  hasClasses,
  canManageHours,
  canManageBusiness,
  onAddDates,
  onClassSettings,
  onClose,
}: HoursSheetProps) {
  const { data: document, isError } = useQuery(knowledgeQueries.document())

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="data-[side=right]:sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Hours and rules</SheetTitle>
          <SheetDescription>When the business is open, and how it takes people.</SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pb-6">
          {document ? (
            <HoursSection flat hours={document.weekly_hours} canManage={canManageHours} />
          ) : (
            <p className="text-body-sm text-muted-foreground">
              {isError ? 'The opening hours didn’t load. Try again in a moment.' : 'Loading…'}
            </p>
          )}
          <section className="flex flex-col gap-2">
            <h3 className="text-h4">Holidays and special hours</h3>
            {canManageHours && (
              <Button variant="outline" size="sm" className="self-start" onClick={onAddDates}>
                <PlusIcon aria-hidden="true" />
                Add dates
              </Button>
            )}
            <ScheduleOverrideList today={today} canManage={canManageHours} />
          </section>
          {takesBookings && canManageBusiness && (
            <section className="flex flex-col gap-2">
              <h3 className="text-h4">Booking rules</h3>
              <BookingSettingsList />
            </section>
          )}
          {hasClasses && (
            <section className="flex flex-col gap-2">
              <h3 className="text-h4">Classes</h3>
              {canManageBusiness && (
                <Button variant="outline" size="sm" className="self-start" onClick={onClassSettings}>
                  <SettingsIcon aria-hidden="true" />
                  Attendance, reminders and cancelling
                </Button>
              )}
              <p className="text-body-sm text-muted-foreground">
                How long a seat is held waiting for its payment is set in{' '}
                <Link to="/payments" className="underline underline-offset-4">
                  Payments, “How you get paid”
                </Link>
                .
              </p>
            </section>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
