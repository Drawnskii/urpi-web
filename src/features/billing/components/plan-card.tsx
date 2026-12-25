import { useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { LoaderCircleIcon } from 'lucide-react'
import { useId, useState } from 'react'

import { PaymentMethodDialog } from '@/features/whatsapp-connection'
import { isApiError } from '@/shared/api'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { t } from '@/shared/i18n'
import { formatPrice, formatShortDate } from '@/shared/lib'
import { cn } from '@/shared/lib/utils'

import { useSetRenewal, useStartCheckout } from '../api/billing-mutations'
import { billingQueries } from '../api/billing-queries'
import {
  choosablePlans,
  isReadOnly,
  periodNote,
  PLAN_STATUS_LABELS,
  renewalPlan,
  type Checkout,
  type Entitlements,
  type Plan,
} from '../model/entitlements'
import { PlanOffer, PlanOffers } from './plan-offer'

// The plans side by side, as the public pricing page shows them, each with what the business can do about it.
// Paying and cancelling never lock: they are how a read-only account comes back
export function PlanCard() {
  const { data: entitlements } = useSuspenseQuery(billingQueries.entitlements())
  const { data: onSale } = useSuspenseQuery(billingQueries.plans())
  const plans = choosablePlans(onSale, entitlements)
  const [withSetup, setWithSetup] = useState(false)

  if (plans.length === 0) return <p className="text-muted-foreground">{t('There is no plan on sale yet. Contact Urpi.')}</p>

  const setupOffer = entitlements.offers_setup ? sharedSetupOffer(plans, entitlements) : null

  return (
    <div className="@container flex w-full flex-col gap-6 @4xl:gap-4">
      {setupOffer && <SetupAddon checked={withSetup} price={setupOffer.price} onCheckedChange={setWithSetup} />}
      <PlanOffers>
        {plans.map((plan) => (
          <PlanChoice key={plan.code} plan={plan} entitlements={entitlements} withSetup={withSetup} />
        ))}
      </PlanOffers>
    </div>
  )
}

interface SetupAddonProps {
  checked: boolean
  price: string | null
  onCheckedChange: (checked: boolean) => void
}

// Optional one-time setup offered once above the plans instead of repeated inside every card
function SetupAddon({ checked, price, onCheckedChange }: SetupAddonProps) {
  const id = useId()

  return (
    <label
      htmlFor={id}
      className={cn(
        // font-serif: card text reads like the rest of the page, not like a field's label
        'mx-auto flex w-full max-w-md cursor-pointer items-start gap-3 rounded-xl border bg-card px-4 py-3.5 font-serif text-card-foreground shadow-sm transition-colors sm:items-center @4xl:max-w-none',
        checked
          ? 'border-primary/60 bg-primary/5 dark:border-secondary/60 dark:bg-secondary/5'
          : 'hover:border-primary/40 dark:hover:border-secondary/40',
      )}
    >
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
        className="mt-1 border-muted-foreground/50 sm:mt-0 dark:border-muted-foreground/60 dark:data-checked:border-secondary dark:data-checked:bg-secondary dark:data-checked:text-secondary-foreground"
      />
      <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <span className="min-w-0">
          <span className="block font-heading text-body font-medium">{t('Set it up for me')}</span>
          <span className="block text-body-sm font-normal text-muted-foreground">
            {t('We configure your account for you, added once to your payment.')}
          </span>
        </span>
        {price && (
          <Badge variant={checked ? 'secondary' : 'outline'} className="shrink-0 tabular-nums">
            {t('+{price} once', { price })}
          </Badge>
        )}
      </span>
    </label>
  )
}

function PlanChoice({ plan, entitlements, withSetup }: { plan: Plan; entitlements: Entitlements; withSetup: boolean }) {
  const { status, next_plan, next_plan_from } = entitlements
  const isCurrent = status !== null && plan.code === entitlements.plan?.code
  const isNext = plan.code === next_plan?.code

  const badge = isCurrent ? (
    <Badge variant={isOverdue(entitlements) ? 'destructive' : 'secondary'}>{PLAN_STATUS_LABELS[status]}</Badge>
  ) : (
    isNext && next_plan_from && <Badge variant="outline">{t('From {shortDate}', { shortDate: formatShortDate(next_plan_from) })}</Badge>
  )

  return (
    <PlanOffer plan={plan} badge={badge}>
      {plan.requires_meta_card && (
        <p className="text-body-sm">{t('Needs a payment method at Meta, which bills you for WhatsApp messages.')}</p>
      )}
      {isCurrent && <p className="text-body-sm text-muted-foreground">{standing(entitlements)}</p>}
      <PlanPayment key={String(withSetup)} plan={plan} entitlements={entitlements} withSetup={withSetup} />
      {/* Only a running paid period can be cancelled: a pilot just ends, and a lapsed plan has ended */}
      {isCurrent && status === 'ACTIVE' && <RenewalControl cancels={entitlements.cancel_at_period_end} />}
    </PlanOffer>
  )
}

function isRenewal(plan: Plan, entitlements: Entitlements) {
  return entitlements.status === null || plan.code === renewalPlan(entitlements)?.code
}

// Why a plan can't be paid right now, or null when a checkout button is offered
function paymentWaitNote(plan: Plan, entitlements: Entitlements) {
  if (entitlements.takes_payment) return null
  if (isRenewal(plan, entitlements)) {
    return t('You can pay the next month in the 5 days before this one ends.')
  }
  const renewal = renewalPlan(entitlements)
  if (Number(plan.price) < Math.max(Number(entitlements.plan?.price), Number(renewal?.price))) {
    return t('You can move to it when you pay the next month.')
  }
  return null
}

// Shown once when setup is offered and at least one plan can be paid; carries the price when every payable plan shares it
function sharedSetupOffer(plans: Plan[], entitlements: Entitlements) {
  const payable = plans.filter((plan) => !plan.contact_only && paymentWaitNote(plan, entitlements) === null)
  if (payable.length === 0) return null
  const prices = new Set(payable.map((plan) => formatPrice(plan.setup_price, plan.currency)))
  return { price: prices.size === 1 ? [...prices][0] : null }
}

// What can be paid for this plan now. The renewal goes straight to Payphone; moving to another plan first says
// what is paid today, as the checkout worked it out, and what each month after
function PlanPayment({ plan, entitlements, withSetup }: { plan: Plan; entitlements: Entitlements; withSetup: boolean }) {
  const { plan: current, offers_setup, current_period_end } = entitlements
  const renews = isRenewal(plan, entitlements)
  const pay = useStartCheckout()
  const [openedAt] = useState(Date.now)

  const waitNote = paymentWaitNote(plan, entitlements)
  if (waitNote) return <p className="text-body-sm">{waitNote}</p>

  function checkout() {
    pay.mutate(
      { plan: plan.code, includesSetup: offers_setup && withSetup },
      { onSuccess: ({ pay_url }) => renews && window.location.assign(pay_url) },
    )
  }

  if (!renews && pay.data) {
    const cheaper = Number(plan.price) < Number(current?.price)
    const paidAhead = current_period_end !== null && Date.parse(current_period_end) > openedAt
    const startsOn = cheaper && paidAhead ? current_period_end : null
    return <Confirmation plan={plan} checkout={pay.data} startsOn={startsOn} onBack={pay.reset} />
  }

  const total = Number(plan.price) + (offers_setup && withSetup ? Number(plan.setup_price) : 0)
  const isHeld = plan.code === current?.code
  const name = { name: plan.name }
  const move = Number(plan.price) > Number(current?.price) ? t('Upgrade to {name}', name) : t('Move to {name}', name)
  const unpaid = isHeld ? t('Stay on {name}', name) : move
  const label = renews ? t('Pay {price}', { price: formatPrice(total.toFixed(2), plan.currency) }) : unpaid
  const errorCode = isApiError(pay.error) ? pay.error.code : null

  return (
    <div className="flex w-full flex-col items-start gap-3">
      <Button type="button" size="lg" variant="secondary" className="w-full" disabled={pay.isPending} onClick={checkout}>
        {pay.isPending && <LoaderCircleIcon data-icon="inline-start" aria-hidden="true" className="animate-spin" />}
        {pay.isPending ? t('Opening Payphone…') : label}
      </Button>
      {pay.error && (
        <p role="alert" className="text-body-sm text-destructive">
          {pay.error.message}
        </p>
      )}
      {errorCode === 'PlanSeatsExceededError' && (
        <Link to="/business" className="text-body-sm underline">
          {t('See your team')}
        </Link>
      )}
      {/* The move would lock a business that works today: the card goes on at Meta first */}
      {errorCode === 'PlanNeedsCardError' && (
        <PaymentMethodDialog
          title={t('Add a payment method at Meta first')}
          description={t('{name} needs one: without it your business would be read-only as soon as you moved.', { name: plan.name })}
          open
          onOpenChange={pay.reset}
        />
      )}
    </div>
  )
}

interface ConfirmationProps {
  plan: Plan
  checkout: Checkout
  startsOn: string | null // when a cheaper plan starts, if not at once
  onBack: () => void
}

function Confirmation({ plan, checkout, startsOn, onBack }: ConfirmationProps) {
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <output className="text-body-sm">
        {t('Pay today {amount}. From then on {price} a month.', {
          amount: formatPrice(checkout.amount, checkout.currency),
          price: formatPrice(plan.price, plan.currency),
        })}{' '}
        {startsOn
          ? t('It starts {shortDate}, when what you’ve paid ends.', { shortDate: formatShortDate(startsOn) })
          : t('You have it as soon as the payment is confirmed.')}
      </output>
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="secondary">
          <a href={checkout.pay_url}>{t('Continue to Payphone')}</a>
        </Button>
        <Button type="button" variant="ghost" onClick={onBack}>
          {t('Back')}
        </Button>
      </div>
    </div>
  )
}

// Money is owed: the grace is running, or the plan lapsed
function isOverdue(entitlements: Entitlements) {
  return entitlements.status === 'PAST_DUE' || isReadOnly(entitlements)
}

// Where the business stands, in a sentence. Nothing renews by itself, so a paid period is "paid until", not "renews"
function standing(entitlements: Entitlements) {
  const { status, covered_until, cancel_at_period_end } = entitlements
  if (status === 'ACTIVE' && covered_until) {
    const date = formatShortDate(covered_until)
    return cancel_at_period_end ? t('Paid until {date}, then cancelled.', { date }) : t('Paid until {date}.', { date })
  }
  if (status === 'PILOT') return periodNote(entitlements)
  return isOverdue(entitlements) ? t('Pay to keep using Urpi.') : null
}

// Two clicks to cancel: it ends with no grace
function RenewalControl({ cancels }: { cancels: boolean }) {
  const renewal = useSetRenewal()
  const [isConfirming, setIsConfirming] = useState(false)

  return (
    <div className="flex w-full flex-col items-start gap-2 border-t pt-4">
      {cancels ? (
        <Button type="button" variant="outline" disabled={renewal.isPending} onClick={() => renewal.mutate(true)}>
          {t('Keep my plan')}
        </Button>
      ) : isConfirming ? (
        <>
          <p className="text-body-sm">
            {t('Cancel? You keep Urpi until the period ends, then the account is read-only and its data is deleted after 90 days.')}
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="destructive"
              disabled={renewal.isPending}
              onClick={() => renewal.mutate(false, { onSuccess: () => setIsConfirming(false) })}
            >
              {renewal.isPending ? t('Cancelling…') : t('Yes, cancel')}
            </Button>
            <Button type="button" variant="ghost" disabled={renewal.isPending} onClick={() => setIsConfirming(false)}>
              {t('Back')}
            </Button>
          </div>
        </>
      ) : (
        <Button type="button" variant="ghost" onClick={() => setIsConfirming(true)}>
          {t('Cancel plan')}
        </Button>
      )}
      {renewal.error && <p role="alert" className="text-body-sm text-destructive">{renewal.error.message}</p>}
    </div>
  )
}
