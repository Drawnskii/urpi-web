import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { PlusIcon, SettingsIcon, TagsIcon } from 'lucide-react'
import { useState } from 'react'

import { todayIn } from '@/features/bookings'
import {
  CancelCourseDialog,
  ClassesSettingsDialog,
  ClassTypesDialog,
  classesQueries,
  CLASSES_TABS,
  EnrollDialog,
  EnrollmentDrawer,
  PlanDialog,
  PlansList,
  resolveClasses,
  RosterDrawer,
  SlotDialog,
  TimetableGrid,
  WeekToolbar,
  type ClassesSearch,
  type ClassesTab,
  type Enrollment,
  type GridCell,
  type Plan,
  type TimetableSlot,
} from '@/features/classes'
import { SubjectPayments } from '@/features/payments'
import { can, useCurrentTenant } from '@/features/tenants'
import { Button } from '@/shared/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'

import { EnrollmentsTab } from './enrollments-tab'

const route = getRouteApi('/_app/classes')

// The dialog open over the page: the business's setup, which only who manages it may change
type SetupDialog =
  | { kind: 'types' }
  | { kind: 'settings' }
  | { kind: 'slot'; slot?: TimetableSlot }
  | { kind: 'plan'; plan?: Plan }
  | { kind: 'cancel-course'; plan: Plan }

// The school: its weekly timetable with the seats taken, the plans it sells, and the enrollments. Every member sees and
// enrolls; who manages the business sets up the class types, the classes and the plans
export function ClassesPage() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const { tab, week, from, to, days } = resolveClasses(search)
  const { data: timetable } = useSuspenseQuery(classesQueries.timetable(from, to))
  const { data: plans } = useSuspenseQuery(classesQueries.plans())
  const { data: settings } = useSuspenseQuery(classesQueries.settings())
  const canManage = can(useCurrentTenant(), 'MANAGE_BUSINESS')
  const today = todayIn(timetable.timezone)
  const [openCell, setOpenCell] = useState<GridCell>()
  const [openEnrollment, setOpenEnrollment] = useState<Enrollment>()
  const [setup, setSetup] = useState<SetupDialog>()
  // The class in the roster as the timetable has it now: its seats may have changed since it was opened
  const openSlot = openCell && timetable.slots.find((slot) => slot.id === openCell.slot.id)

  function handleChange(next: ClassesSearch) {
    void navigate({ search: (previous) => ({ ...previous, ...next }), replace: true })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 md:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2">Classes</h1>
        <div className="flex flex-wrap items-center gap-2">
          {canManage && (
            <Button variant="outline" onClick={() => setSetup({ kind: 'settings' })}>
              <SettingsIcon aria-hidden="true" />
              Settings
            </Button>
          )}
          {tab === 'timetable' && canManage && (
            <>
              <Button variant="outline" onClick={() => setSetup({ kind: 'types' })}>
                <TagsIcon aria-hidden="true" />
                Class types
              </Button>
              <Button onClick={() => setSetup({ kind: 'slot' })}>
                <PlusIcon aria-hidden="true" />
                Add a class
              </Button>
            </>
          )}
          {tab === 'plans' && canManage && (
            <Button onClick={() => setSetup({ kind: 'plan' })}>
              <PlusIcon aria-hidden="true" />
              Add a plan
            </Button>
          )}
          {tab === 'enrollments' && (
            <EnrollDialog plans={plans} timetable={timetable} today={today} onEnrolled={setOpenEnrollment} />
          )}
        </div>
      </header>
      <Tabs value={tab} onValueChange={(next) => handleChange({ tab: next as ClassesTab })}>
        <TabsList aria-label="What to see">
          {CLASSES_TABS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {tab === 'timetable' && (
        <>
          <WeekToolbar week={week} today={today} onChange={(next) => handleChange({ week: next })} />
          {timetable.slots.length === 0 ? (
            <p className="text-body-sm text-muted-foreground">
              {canManage
                ? 'The timetable is empty. Add what is taught with “Class types”, then its classes.'
                : 'The timetable is empty: whoever manages the business adds its classes.'}
            </p>
          ) : (
            <TimetableGrid timetable={timetable} days={days} today={today} onOpen={setOpenCell} />
          )}
        </>
      )}
      {tab === 'plans' && (
        <PlansList
          plans={plans}
          classTypes={timetable.class_types}
          canManage={canManage}
          onEdit={(plan) => setSetup({ kind: 'plan', plan })}
          onCancelCourse={(plan) => setSetup({ kind: 'cancel-course', plan })}
        />
      )}
      {tab === 'enrollments' && <EnrollmentsTab onOpen={setOpenEnrollment} />}
      {openCell && openSlot && (
        <RosterDrawer
          slot={openSlot}
          day={openCell.day}
          timetable={timetable}
          plans={plans}
          canManage={canManage}
          onOpenEnrollment={(enrollment) => {
            setOpenCell(undefined)
            setOpenEnrollment(enrollment)
          }}
          onEdit={(slot) => {
            setOpenCell(undefined)
            setSetup({ kind: 'slot', slot })
          }}
          onClose={() => setOpenCell(undefined)}
        />
      )}
      {openEnrollment && (
        // Keyed: the drawer holds the enrollment as its last answer said, so another one starts from its own
        <EnrollmentDrawer
          key={openEnrollment.id}
          enrollment={openEnrollment}
          timetable={timetable}
          today={today}
          onClose={() => setOpenEnrollment(undefined)}
          renderPayments={(enrollment) => (
            <SubjectPayments subject={{ kind: 'ENROLLMENT', id: enrollment.id, currency: enrollment.currency }} />
          )}
        />
      )}
      {setup?.kind === 'settings' && <ClassesSettingsDialog settings={settings} onClose={() => setSetup(undefined)} />}
      {setup?.kind === 'cancel-course' && (
        <CancelCourseDialog plan={setup.plan} today={today} onClose={() => setSetup(undefined)} />
      )}
      {setup?.kind === 'types' && (
        <ClassTypesDialog classTypes={timetable.class_types} onClose={() => setSetup(undefined)} />
      )}
      {setup?.kind === 'slot' && (
        <SlotDialog timetable={timetable} slot={setup.slot} onClose={() => setSetup(undefined)} />
      )}
      {setup?.kind === 'plan' && (
        <PlanDialog classTypes={timetable.class_types} plan={setup.plan} onClose={() => setSetup(undefined)} />
      )}
    </div>
  )
}
