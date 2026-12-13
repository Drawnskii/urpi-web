import { BanIcon, PencilIcon } from 'lucide-react'

import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { formatMoney } from '@/shared/lib'

import { enrollmentsLabel, periodLabel, planRules, type ClassType, type Plan } from '../model/classes'

interface PlansListProps {
  plans: Plan[]
  classTypes: ClassType[]
  canManage: boolean // may add and change plans
  onEdit: (plan: Plan) => void
  onCancelCourse: (plan: Plan) => void
}

// What the business sells, as cards: the total for a period (price and materials), what the plan lets the client do,
// and which classes it includes
export function PlansList({ plans, classTypes, canManage, onEdit, onCancelCourse }: PlansListProps) {
  if (plans.length === 0) {
    return (
      <p className="text-body-sm text-muted-foreground">
        No plans yet: a plan is what a client pays for, like “2 days a week, $45 a month”.
      </p>
    )
  }

  return (
    <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {plans.map((plan) => {
        const needed = enrollmentsLabel(plan)
        const isShort = plan.min_enrollments !== null && plan.enrolled < plan.min_enrollments
        const includes = plan.class_type_ids
          .map((typeId) => classTypes.find((type) => type.id === typeId)?.name)
          .filter(Boolean)
        return (
          <li key={plan.id} className="flex flex-col gap-2 rounded-xl border bg-card p-4 text-card-foreground">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-h4">{plan.name}</h3>
              {!plan.is_active && <Badge variant="outline">Not on sale</Badge>}
            </div>
            <p className="text-h3 tabular-nums">
              {formatMoney(plan.total, plan.currency)}
              <span className="text-body-sm font-normal text-muted-foreground"> / {periodLabel(plan)}</span>
            </p>
            {plan.materials_fee && (
              <p className="text-body-sm text-muted-foreground">
                {formatMoney(plan.price, plan.currency)} and {formatMoney(plan.materials_fee, plan.currency)} of materials
              </p>
            )}
            {plan.deposit && (
              <p className="text-body-sm text-muted-foreground">
                A deposit of {formatMoney(plan.deposit, plan.currency)} holds a seat
              </p>
            )}
            <p className="text-body-sm">{planRules(plan)}</p>
            <p className="text-body-sm text-muted-foreground">
              {plan.enrolled} enrolled from today on · {formatMoney(plan.collected, plan.currency)} paid
              {needed && <Badge variant={isShort ? 'destructive' : 'secondary'} className="ml-2">{needed}</Badge>}
            </p>
            <p className="text-body-sm text-muted-foreground">
              {includes.length > 0 ? `Includes ${includes.join(', ')}` : 'Includes every class'}
            </p>
            {plan.description && <p className="text-body-sm whitespace-pre-wrap">{plan.description}</p>}
            {canManage && (
              <div className="mt-auto flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => onEdit(plan)}>
                  <PencilIcon aria-hidden="true" />
                  Edit
                </Button>
                {plan.enrolled > 0 && (
                  <Button variant="ghost" size="sm" onClick={() => onCancelCourse(plan)}>
                    <BanIcon aria-hidden="true" />
                    Cancel a period…
                  </Button>
                )}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
