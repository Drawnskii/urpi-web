import { useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { Clock3Icon, PlusIcon, TagsIcon } from 'lucide-react'
import { useState } from 'react'

import { bookingQueries } from '@/features/bookings'
import { CALENDAR_TABS, resolveCalendar, type CalendarSearch, type CalendarSpan, type CalendarTab } from '@/features/calendar'
import {
  CancelCourseDialog,
  ClassesSettingsDialog,
  classesQueries,
  ClassTypesDialog,
  EnrollDialog,
  EnrollmentDrawer,
  PlanDialog,
  PlansList,
  SlotDialog,
  type Enrollment,
  type Plan,
  type TimetableSlot,
} from '@/features/classes'
import { SubjectPayments } from '@/features/payments'
import { can, tenantQueries, useCurrentTenant } from '@/features/tenants'
import { Button } from '@/shared/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import { isMobileScreen } from '@/shared/hooks'
import { t } from '@/shared/i18n'
import { todayIn } from '@/shared/lib'

import { CalendarPageSkeleton } from './calendar-page-skeleton'
import { CalendarView } from './calendar-view'
import { EnrollmentsTab } from './enrollments-tab'
import { HoursSheet } from './hours-sheet'
import { NewDialog, type NewKind } from './new-dialog'

const route = getRouteApi('/_app/calendar')

// The dialog or panel open over the page
type Open =
  | { kind: 'new'; start?: NewKind; span?: CalendarSpan }
  | { kind: 'hours' }
  | { kind: 'types' }
  | { kind: 'settings' }
  | { kind: 'slot'; slot: TimetableSlot }
  | { kind: 'plan'; plan?: Plan }
  | { kind: 'cancel-course'; plan: Plan }

// The business's time: appointments and classes on one calendar, and for a business with classes, its plans and
// enrollments beside it. Every member books and enrolls; setting things up asks for the permission it needs
export function CalendarPage() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const tenant = useCurrentTenant()
  const modules = {
    appointments: tenant?.modules.includes('APPOINTMENTS') ?? false,
    classes: tenant?.modules.includes('CLASSES') ?? false,
  }
  const { view, date, from, to, ...resolved } = resolveCalendar(search, isMobileScreen())
  const tab = modules.classes ? resolved.tab : 'calendar'
  // What an off module would answer is 403: not asked
  const { data: appointments = [] } = useQuery({ ...bookingQueries.agenda(from, to), enabled: modules.appointments })
  const { data: hours } = useQuery({ ...bookingQueries.hours(from, to), enabled: modules.appointments })
  const { data: bookingSettings } = useQuery({ ...bookingQueries.settings(), enabled: modules.appointments })
  const { data: timetable } = useQuery({ ...classesQueries.timetable(from, to), enabled: modules.classes })
  const { data: plans = [] } = useQuery({ ...classesQueries.plans(), enabled: modules.classes })
  const { data: classesSettings } = useQuery({ ...classesQueries.settings(), enabled: modules.classes })
  const { data: overrides = [] } = useQuery(tenantQueries.scheduleOverrides(from, to))
  const [open, setOpen] = useState<Open>()
  const [openEnrollment, setOpenEnrollment] = useState<Enrollment>()

  const timezone = hours?.timezone ?? timetable?.timezone
  if (!timezone) return <CalendarPageSkeleton />

  const today = todayIn(timezone)
  const canManageBusiness = can(tenant, 'MANAGE_BUSINESS')
  const canManageHours = can(tenant, 'MANAGE_AGENT')
  const kinds: NewKind[] = [
    ...(modules.appointments ? (['appointment'] as const) : []),
    ...(modules.classes && canManageBusiness ? (['class'] as const) : []),
    ...(canManageHours ? (['hours'] as const) : []),
  ]
  const close = () => setOpen(undefined)

  function handleChange(next: CalendarSearch) {
    void navigate({ search: (previous) => ({ ...previous, ...next }), replace: true })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 md:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2">{t('Calendar')}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setOpen({ kind: 'hours' })}>
            <Clock3Icon aria-hidden="true" />
            {t('Hours and rules')}
          </Button>
          {modules.classes && canManageBusiness && (
            <Button variant="outline" onClick={() => setOpen({ kind: 'types' })}>
              <TagsIcon aria-hidden="true" />
              {t('Class types')}
            </Button>
          )}
          {tab === 'calendar' && kinds.length > 0 && (
            <Button onClick={() => setOpen({ kind: 'new' })}>
              <PlusIcon aria-hidden="true" />
              {t('New')}
            </Button>
          )}
          {tab === 'plans' && canManageBusiness && (
            <Button onClick={() => setOpen({ kind: 'plan' })}>
              <PlusIcon aria-hidden="true" />
              {t('Add a plan')}
            </Button>
          )}
          {tab === 'enrollments' && timetable && (
            <EnrollDialog
              plans={plans}
              timetable={timetable}
              today={today}
              canAddPlan={canManageBusiness}
              onEnrolled={setOpenEnrollment}
            />
          )}
        </div>
      </header>
      {modules.classes && (
        <Tabs value={tab} onValueChange={(next) => handleChange({ tab: next as CalendarTab })}>
          <TabsList aria-label={t('What to see')}>
            {CALENDAR_TABS.map(({ value, label }) => (
              <TabsTrigger key={value} value={value}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      )}
      {tab === 'calendar' && (
        <CalendarView
          view={view}
          date={date}
          today={today}
          timezone={timezone}
          show={search.show}
          modules={modules}
          appointments={appointments}
          hours={hours}
          overrides={overrides}
          timetable={timetable}
          plans={plans}
          canManageClasses={canManageBusiness}
          snapMinutes={bookingSettings?.slot_step_minutes ?? 15}
          onChange={handleChange}
          onPick={(span) => kinds.length > 0 && setOpen({ kind: 'new', span })}
          onEditSlot={(slot) => setOpen({ kind: 'slot', slot })}
          onOpenEnrollment={setOpenEnrollment}
        />
      )}
      {tab === 'plans' && (
        <PlansList
          plans={plans}
          classTypes={timetable?.class_types ?? []}
          canManage={canManageBusiness}
          onEdit={(plan) => setOpen({ kind: 'plan', plan })}
          onCancelCourse={(plan) => setOpen({ kind: 'cancel-course', plan })}
        />
      )}
      {tab === 'enrollments' && <EnrollmentsTab onOpen={setOpenEnrollment} />}

      {openEnrollment && timetable && (
        // Keyed: the drawer holds the enrollment as its last answer said, so another one starts from its own
        <EnrollmentDrawer
          key={openEnrollment.id}
          enrollment={openEnrollment}
          timetable={timetable}
          today={today}
          onClose={() => setOpenEnrollment(undefined)}
          renderPayments={({ id, currency }) => <SubjectPayments subject={{ kind: 'ENROLLMENT', id, currency }} />}
        />
      )}
      {open?.kind === 'hours' && (
        <HoursSheet
          today={today}
          takesBookings={modules.appointments || (tenant?.modules.includes('ORDERS') ?? false)}
          hasClasses={modules.classes}
          canManageHours={canManageHours}
          canManageBusiness={canManageBusiness}
          onAddDates={() => setOpen({ kind: 'new', start: 'hours' })}
          onClassSettings={() => setOpen({ kind: 'settings' })}
          onClose={close}
        />
      )}
      {open?.kind === 'new' && (
        <NewDialog
          kinds={kinds}
          plans={plans}
          kind={open.start}
          span={open.span}
          today={today}
          modules={modules}
          timetable={timetable}
          hours={hours}
          onBooked={(day) => handleChange({ date: day })}
          onClose={close}
        />
      )}
      {open?.kind === 'settings' && classesSettings && (
        <ClassesSettingsDialog settings={classesSettings} onClose={close} />
      )}
      {open?.kind === 'types' && timetable && (
        <ClassTypesDialog classTypes={timetable.class_types} plans={plans} onClose={close} />
      )}
      {open?.kind === 'slot' && timetable && (
        <SlotDialog timetable={timetable} plans={plans} slot={open.slot} onClose={close} />
      )}
      {open?.kind === 'plan' && timetable && (
        <PlanDialog classTypes={timetable.class_types} plan={open.plan} onClose={close} />
      )}
      {open?.kind === 'cancel-course' && <CancelCourseDialog plan={open.plan} today={today} onClose={close} />}
    </div>
  )
}
