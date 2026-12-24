import { useId, type ReactNode } from 'react'
import { CheckIcon, XIcon } from 'lucide-react'

import { Badge } from '@/shared/components/ui/badge'
import { formatPrice } from '@/shared/lib'
import { cn } from '@/shared/lib/utils'

import type { Plan } from '../model/entitlements'
import { planHighlights } from '../model/plan-highlights'
import '@/shared/styles/lit-card.css'

interface PlanOffersProps {
  /** A PlanOffer each */
  children: ReactNode
}

/** The plans side by side, in a column where they don't fit */
export function PlanOffers({ children }: PlanOffersProps) {
  return (
    <ul
      aria-label="Plans"
      className="flex w-full flex-col items-center justify-center gap-6 lg:flex-row lg:items-stretch"
    >
      {children}
    </ul>
  )
}

interface PlanOfferProps {
  plan: Plan
  /** Where the business stands with the plan. One it already has is not advertised as the most popular */
  badge?: ReactNode
  /** What can be done with it, at the bottom */
  children: ReactNode
}

/** A plan: its price and what it includes. A featured one is lit and stands taller than the others */
export function PlanOffer({ plan, badge, children }: PlanOfferProps) {
  const isLit = plan.featured && !badge
  const nameId = useId()

  return (
    <li
      aria-labelledby={nameId}
      data-lit={isLit || undefined}
      className={cn(
        'lit-card relative isolate flex w-full max-w-md flex-col rounded-xl border p-6 xl:p-8',
        isLit
          ? // dark: deep teal in both themes, with a focus ring and boxes that show on it. Taller at both ends, so
            // what is inside stays in line with the other cards
            'dark border-primary bg-primary text-primary-foreground shadow-xl *:[--input:var(--primary-foreground)] *:[--ring:var(--secondary)] lg:-my-4 lg:py-10 xl:py-12'
          : 'bg-card text-card-foreground shadow-sm',
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id={nameId} className="text-h3">
          {plan.name}
        </h2>
        {isLit ? <Badge variant="secondary">Most Popular</Badge> : badge}
      </div>

      <p className="mt-4 flex items-baseline gap-2">
        <span className="font-heading text-display">{formatPrice(plan.price, plan.currency)}</span>
        <span className="text-body-sm opacity-80">a month, tax included</span>
      </p>

      <ul className="mt-6 mb-8 flex flex-col gap-3">
        {planHighlights(plan).map(({ name, isIncluded }) => (
          <li key={name} className={cn('flex items-center gap-3 text-body-sm', !isIncluded && 'text-muted-foreground')}>
            {isIncluded ? (
              <CheckIcon className={cn('size-4 shrink-0', isLit ? 'text-secondary' : 'text-chart-5')} aria-hidden="true" />
            ) : (
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {name}
            {!isIncluded && <span className="sr-only">: not included</span>}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-col gap-4">{children}</div>
    </li>
  )
}
