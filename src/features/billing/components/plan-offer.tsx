import { useId, type ReactNode } from 'react'
import { CheckIcon, XIcon } from 'lucide-react'

import { Badge } from '@/shared/components/ui/badge'
import { WhatsAppButton } from '@/shared/components/whatsapp-button'
import { CONTACT_PHONE } from '@/shared/config'
import { t } from '@/shared/i18n'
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
    <div className="@container w-full">
      <ul
        aria-label={t('Plans')}
        className="flex flex-col items-center justify-center gap-6 @4xl:flex-row @4xl:items-stretch"
      >
        {children}
      </ul>
    </div>
  )
}

interface PlanOfferProps {
  plan: Plan
  /** Where the business stands with the plan. One it already has is not advertised as the most popular */
  badge?: ReactNode
  /** What can be done with it, at the bottom. A plan sold by contact has only its own button */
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
        'lit-card relative isolate flex w-full max-w-md flex-col rounded-xl border p-6 @4xl:flex-1 @5xl:p-8',
        isLit
          ? // dark: deep teal in both themes, with a focus ring and boxes that show on it. Taller at both ends, so
            // what is inside stays in line with the other cards
            'dark border-primary bg-primary text-primary-foreground shadow-xl *:[--input:var(--primary-foreground)] *:[--ring:var(--secondary)] @4xl:-my-4 @4xl:py-10 @5xl:py-12'
          : 'bg-card text-card-foreground shadow-sm',
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id={nameId} className="text-h3">
          {plan.name}
        </h2>
        {isLit ? <Badge variant="secondary">{t('Most Popular')}</Badge> : badge}
        {plan.coming_soon && <Badge variant="outline">{t('Coming Soon')}</Badge>}
      </div>

      <p className="mt-4 flex flex-col gap-1">
        <span className="font-heading text-display">
          {plan.contact_only ? t('Custom') : formatPrice(plan.price, plan.currency)}
        </span>
        <span className="text-body-sm opacity-80">
          {plan.contact_only ? t('priced for your company') : t('a month, tax included')}
        </span>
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
            {!isIncluded && <span className="sr-only">{t(': not included')}</span>}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-col gap-4">
        {plan.contact_only ? (
          <WhatsAppButton
            variant="outline"
            phone={CONTACT_PHONE}
            message={t('Hi! I\'d like to know more about {name} for my company.', { name: plan.name })}
          >
            {t('Contact Us')}
          </WhatsAppButton>
        ) : (
          children
        )}
      </div>
    </li>
  )
}
