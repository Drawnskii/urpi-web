import { CheckIcon, XIcon } from 'lucide-react'

import type { Plan } from '@/features/billing'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { cn } from '@/shared/lib/utils'

import { PLAN_FEATURES } from '../model/plan-feature'

interface PlanComparisonSectionProps {
  headline: string
  plans: Plan[]
}

/** What each plan has, a row each. A featured plan's column is tinted */
export function PlanComparisonSection({ headline, plans }: PlanComparisonSectionProps) {
  return (
    <section
      aria-labelledby="plan-comparison-heading"
      className="w-full border-y border-border bg-muted/40 py-12 lg:py-16"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <h2 id="plan-comparison-heading" className="text-center text-h1 text-balance text-foreground">
          {headline}
        </h2>

        <div className="mt-10 overflow-hidden rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="h-12 px-3 sm:px-4">Feature</TableHead>
                {plans.map(({ code, name, featured }) => (
                  <TableHead
                    key={code}
                    scope="col"
                    className={cn('px-2 text-center sm:px-4', featured && 'bg-primary/10 dark:bg-primary/30')}
                  >
                    {name}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {PLAN_FEATURES.map((feature) => (
                <TableRow key={feature.name}>
                  <TableHead scope="row" className="h-12 px-3 sm:px-4 whitespace-normal">
                    {feature.name}
                  </TableHead>
                  {plans.map((plan) => (
                    <TableCell
                      key={plan.code}
                      className={cn('px-2 text-center sm:px-4 tabular-nums', plan.featured && 'bg-muted/50')}
                    >
                      <FeatureValue value={feature.of(plan)} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </section>
  )
}

interface FeatureValueProps {
  value: string | boolean
}

function FeatureValue({ value }: FeatureValueProps) {
  if (typeof value === 'string') return value

  const Icon = value ? CheckIcon : XIcon
  return (
    <>
      <Icon className={cn('mx-auto size-4', !value && 'text-muted-foreground')} aria-hidden="true" />
      <span className="sr-only">{value ? 'Included' : 'Not included'}</span>
    </>
  )
}
