import { useId, type ReactNode } from 'react'
import { CheckIcon, FlameIcon, XIcon } from 'lucide-react'

import { Badge } from '@/shared/components/ui/badge'
import { Separator } from '@/shared/components/ui/separator'
import { WhatsAppButton } from '@/shared/components/whatsapp-button'
import { CONTACT_PHONE } from '@/shared/config'
import { t } from '@/shared/i18n'
import { formatPrice } from '@/shared/lib'
import { cn } from '@/shared/lib/utils'
import '@/shared/styles/lit-card.css'

import type { Plan } from '../model/entitlements'
import { planHighlights } from '../model/plan-highlights'
import './plan-offer.css'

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
        className="items-center justify-center gap-6 @4xl:flex-row @4xl:items-stretch @4xl:py-4"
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

/** A plan: its price and what it includes. Every card shares the same grainy surface; a featured one stands
    taller and wears Urpi's green aura border */
export function PlanOffer({ plan, badge, children }: PlanOfferProps) {
  const isFeatured = plan.featured && !badge
  const nameId = useId()

  return (
    <li
      aria-labelledby={nameId}
      className={cn(
        'relative isolate flex w-full max-w-md rounded-xl @4xl:flex-1',
        isFeatured
          ? // Taller at both ends, so the heading, price, divider and button stay in line with the other cards
            'plan-offer-aura shadow-lg @4xl:-my-4'
          : 'border shadow-sm',
      )}
    >
      <div
        className={cn(
          'lit-card relative isolate flex min-w-0 flex-1 flex-col bg-card p-6 text-card-foreground @5xl:p-8',
          isFeatured
            ? 'rounded-[calc(var(--radius-xl)-var(--aura-border))] @4xl:py-10 @5xl:py-12'
            : 'rounded-[calc(var(--radius-xl)-1px)]',
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id={nameId} className="text-h3">
            {plan.name}
          </h2>
          {(isFeatured || badge || plan.coming_soon) && (
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              {isFeatured ? (
                <Badge variant="secondary">
                  <FlameIcon data-icon="inline-start" aria-hidden="true" />
                  {t('Most Popular')}
                </Badge>
              ) : (
                badge
              )}
              {plan.coming_soon && <Badge variant="outline">{t('Coming Soon')}</Badge>}
            </div>
          )}
        </div>

        <p className="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-heading text-display tabular-nums">
            {plan.contact_only ? t('Custom') : formatPrice(plan.price, plan.currency)}
          </span>
          <span className="text-body-sm text-muted-foreground">
            {plan.contact_only ? t('priced for your company') : t('a month, tax included')}
          </span>
        </p>

        <Separator className="my-6" />

        <ul className="mb-8 gap-3">
          {planHighlights(plan).map(({ name, isIncluded }) => (
            <li key={name} className={cn('flex items-center gap-3 text-body-sm', !isIncluded && 'text-muted-foreground')}>
              {isIncluded ? (
                <CheckIcon
                  className={cn('size-4 shrink-0', isFeatured ? 'text-primary dark:text-secondary' : 'text-chart-5')}
                  aria-hidden="true"
                />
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
      </div>
    </li>
  )
}
