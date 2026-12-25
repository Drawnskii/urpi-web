import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { PlusIcon, SettingsIcon } from 'lucide-react'

import { BookingSettingsList } from '@/features/bookings'
import { HoursSection, knowledgeQueries } from '@/features/knowledge'
import { ScheduleOverrideList } from '@/features/tenants'
import { Button } from '@/shared/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/components/ui/sheet'
import { t, tx } from '@/shared/i18n'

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
          <SheetTitle>{t('Hours and rules')}</SheetTitle>
          <SheetDescription>{t('When the business is open, and how it takes people.')}</SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pb-6">
          {document ? (
            <HoursSection flat hours={document.weekly_hours} canManage={canManageHours} />
          ) : (
            <p className="text-body-sm text-muted-foreground">
              {isError ? t('The opening hours didn’t load. Try again in a moment.') : t('Loading…')}
            </p>
          )}
          <section className="flex flex-col gap-2">
            <h3 className="text-h4">{t('Holidays and special hours')}</h3>
            {canManageHours && (
              <Button variant="outline" size="sm" className="self-start" onClick={onAddDates}>
                <PlusIcon aria-hidden="true" />
                {t('Add dates')}
              </Button>
            )}
            <ScheduleOverrideList today={today} canManage={canManageHours} />
          </section>
          {takesBookings && canManageBusiness && (
            <section className="flex flex-col gap-2">
              <h3 className="text-h4">{t('Booking rules')}</h3>
              <BookingSettingsList />
            </section>
          )}
          {hasClasses && (
            <section className="flex flex-col gap-2">
              <h3 className="text-h4">{t('Classes')}</h3>
              {canManageBusiness && (
                <Button variant="outline" size="sm" className="h-auto min-h-7 self-start py-1 text-left whitespace-normal" onClick={onClassSettings}>
                  <SettingsIcon aria-hidden="true" />
                  {t('Attendance, reminders and cancelling')}
                </Button>
              )}
              <p className="text-body-sm text-muted-foreground">
                {tx('How long a seat is held waiting for its payment is set in {payments}.', {
                  payments: (
                    <Link to="/payments" className="underline underline-offset-4">
                      {t('Payments, “How you get paid”')}
                    </Link>
                  ),
                })}
              </p>
            </section>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
