import { CheckIcon } from 'lucide-react'

import type { Plan } from '@/features/billing'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

import { PLAN_FEATURES } from '../model/plan-feature'

interface PlanComparisonSectionProps {
  headline: string
  plans: Plan[]
}

/** What each plan has, a row each. A featured plan's column is a step deeper than the rest */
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
            <TableHeader className="not-dark:bg-muted/50">
              <TableRow>
                <TableHead className="h-12 px-3 sm:px-4">{t('Feature')}</TableHead>
                {plans.map(({ code, name, featured }) => (
                  <TableHead
                    key={code}
                    scope="col"
                    className={cn(
                      'w-26 min-w-26 px-2 text-center whitespace-normal sm:w-40 sm:min-w-40 sm:px-4',
                      featured && 'bg-muted dark:bg-primary/30',
                    )}
                  >
                    {name}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {PLAN_FEATURES.map((feature) => (
                <TableRow key={feature.name} className="even:not-dark:bg-muted/20">
                  <TableHead scope="row" className="h-12 px-3 whitespace-normal sm:px-4">
                    {feature.name}
                  </TableHead>
                  {plans.map((plan) => (
                    <TableCell
                      key={plan.code}
                      className={cn(
                        'px-2 text-center tabular-nums sm:px-4',
                        plan.featured && 'not-dark:in-[tr:nth-child(even)]:bg-muted/40 dark:bg-muted/50',
                      )}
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
  if (!value) return <span className="sr-only">{t('Not included')}</span>

  return (
    <>
      <CheckIcon className="mx-auto size-4" aria-hidden="true" />
      <span className="sr-only">{t('Included')}</span>
    </>
  )
}
