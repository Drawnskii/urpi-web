import { useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { CheckIcon, LoaderCircleIcon } from 'lucide-react'
import { useId, useState } from 'react'

import { BUSINESS_MODULES } from '@/features/tenants'
import { PaymentMethodDialog } from '@/features/whatsapp-connection'
import { isApiError } from '@/shared/api'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Label } from '@/shared/components/ui/label'
import { formatMoney, formatShortDate } from '@/shared/lib'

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

// The plans side by side, drawn like the public pages' offer: the price, what it includes and one call to action.
// Paying and cancelling never lock: they are how a read-only account comes back
export function PlanCard() {
  const { data: entitlements } = useSuspenseQuery(billingQueries.entitlements())
  const { data: onSale } = useSuspenseQuery(billingQueries.plans())
  const plans = choosablePlans(onSale, entitlements)

  if (plans.length === 0) return <p className="text-muted-foreground">There is no plan on sale yet. Contact Urpi.</p>

  return (
    <section aria-label="Plans" className="grid w-full items-start gap-4 sm:grid-cols-2">
      {plans.map((plan) => (
        <PlanOffer key={plan.code} plan={plan} entitlements={entitlements} />
      ))}
    </section>
  )
}

function PlanOffer({ plan, entitlements }: { plan: Plan; entitlements: Entitlements }) {
  const { status, next_plan, next_plan_from } = entitlements
  const isCurrent = status !== null && plan.code === entitlements.plan?.code
  const isNext = plan.code === next_plan?.code
  const titleId = useId()

  return (
    <article aria-labelledby={titleId} className="flex w-full flex-col items-start gap-4 rounded-xl border bg-card p-6">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <h2 id={titleId} className="text-h2">
          {plan.name}
        </h2>
        {isCurrent && (
          <Badge variant={isOverdue(entitlements) ? 'destructive' : 'secondary'}>
            {PLAN_STATUS_LABELS[status]}
          </Badge>
        )}
        {isNext && next_plan_from && <Badge variant="outline">From {formatShortDate(next_plan_from)}</Badge>}
      </div>
      <p>
        <span className="font-heading text-h1">{formatMoney(plan.price, plan.currency)}</span>{' '}
        <span className="text-body-sm text-muted-foreground">a month, IVA included</span>
      </p>
      <ul className="flex flex-col gap-1">
        {includes(plan).map((line) => (
          <li key={line} className="flex items-center gap-3 py-1">
            <span
              aria-hidden="true"
              className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
            >
              <CheckIcon className="size-3.5" />
            </span>
            <span className="text-body-sm">{line}</span>
          </li>
        ))}
      </ul>
      {isCurrent && <p className="text-body-sm text-muted-foreground">{standing(entitlements)}</p>}
      <PlanPayment plan={plan} entitlements={entitlements} />
      {/* Only a running paid period can be cancelled: a pilot just ends, and a lapsed plan has ended */}
      {isCurrent && status === 'ACTIVE' && <RenewalControl cancels={entitlements.cancel_at_period_end} />}
    </article>
  )
}

// What can be paid for this plan now. The renewal goes straight to Payphone; moving to another plan first says
// what is paid today, as the checkout worked it out, and what each month after
function PlanPayment({ plan, entitlements }: { plan: Plan; entitlements: Entitlements }) {
  const { status, plan: current, takes_payment, offers_setup, current_period_end } = entitlements
  const renewal = renewalPlan(entitlements)
  const renews = status === null || plan.code === renewal?.code
  const pay = useStartCheckout()
  const [withSetup, setWithSetup] = useState(false)
  const setupId = useId()
  const [openedAt] = useState(Date.now)

  if (!takes_payment) {
    if (renews) {
      return <p className="text-body-sm">You can pay the next month in the 5 days before this one ends.</p>
    }
    if (Number(plan.price) < Math.max(Number(current?.price), Number(renewal?.price))) {
      return <p className="text-body-sm">You can move to it when you pay the next month.</p>
    }
  }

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
  const move = Number(plan.price) > Number(current?.price) ? 'Upgrade to' : 'Move to'
  const label = renews ? `Pay ${formatMoney(total.toFixed(2), plan.currency)}` : `${isHeld ? 'Stay on' : move} ${plan.name}`
  const errorCode = isApiError(pay.error) ? pay.error.code : null

  return (
    <div className="flex w-full flex-col items-start gap-3">
      {offers_setup && (
        <div className="flex items-center gap-2">
          <Checkbox id={setupId} checked={withSetup} onCheckedChange={(checked) => setWithSetup(checked === true)} />
          <Label htmlFor={setupId}>Set it up for me, once: {formatMoney(plan.setup_price, plan.currency)}</Label>
        </div>
      )}
      <Button type="button" size="lg" variant="secondary" disabled={pay.isPending} onClick={checkout}>
        {pay.isPending && <LoaderCircleIcon data-icon="inline-start" aria-hidden="true" className="animate-spin" />}
        {pay.isPending ? 'Opening Payphone…' : label}
      </Button>
      {pay.error && (
        <p role="alert" className="text-body-sm text-destructive">
          {pay.error.message}
        </p>
      )}
      {errorCode === 'PlanSeatsExceededError' && (
        <Link to="/business" className="text-body-sm underline">
          See your team
        </Link>
      )}
      {/* The move would lock a business that works today: the card goes on at Meta first */}
      {errorCode === 'PlanNeedsCardError' && (
        <PaymentMethodDialog
          title="Add a payment method at Meta first"
          description={`${plan.name} needs one: without it your business would be read-only as soon as you moved.`}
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
        Pay today {formatMoney(checkout.amount, checkout.currency)}. From then on{' '}
        {formatMoney(plan.price, plan.currency)} a month.{' '}
        {startsOn
          ? `It starts ${formatShortDate(startsOn)}, when what you’ve paid ends.`
          : 'You have it as soon as the payment is confirmed.'}
      </output>
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <a href={checkout.pay_url}>Continue to Payphone</a>
        </Button>
        <Button type="button" variant="ghost" onClick={onBack}>
          Back
        </Button>
      </div>
    </div>
  )
}

function includes(plan: Plan) {
  const modules = BUSINESS_MODULES.filter(({ value }) => value !== 'CRM' && plan.modules.includes(value))
  return [
    `${plan.messages_per_month} agent messages a month`,
    `Up to ${plan.seats} people`,
    modules.length > 0 && modules.map(({ label }) => label).join(', '),
    plan.modules.includes('CRM') && 'CRM: a board of your chances of a sale',
    plan.requires_meta_card && 'Needs a payment method at Meta, which bills you for WhatsApp messages',
    'Your team’s replies are never counted',
  ].filter((line) => typeof line === 'string')
}

// Money is owed: the grace is running, or the plan lapsed
function isOverdue(entitlements: Entitlements) {
  return entitlements.status === 'PAST_DUE' || isReadOnly(entitlements)
}

// Where the business stands, in a sentence. Nothing renews by itself, so a paid period is "paid until", not "renews"
function standing(entitlements: Entitlements) {
  const { status, covered_until, cancel_at_period_end } = entitlements
  if (status === 'ACTIVE' && covered_until) {
    return `Paid until ${formatShortDate(covered_until)}${cancel_at_period_end ? ', then cancelled' : ''}.`
  }
  if (status === 'PILOT') return periodNote(entitlements)
  return isOverdue(entitlements) ? 'Pay to keep using Urpi.' : null
}

// Two clicks to cancel: it ends with no grace
function RenewalControl({ cancels }: { cancels: boolean }) {
  const renewal = useSetRenewal()
  const [isConfirming, setIsConfirming] = useState(false)

  return (
    <div className="flex w-full flex-col items-start gap-2 border-t pt-4">
      {cancels ? (
        <Button type="button" variant="outline" disabled={renewal.isPending} onClick={() => renewal.mutate(true)}>
          Keep my plan
        </Button>
      ) : isConfirming ? (
        <>
          <p className="text-body-sm">
            Cancel? You keep Urpi until the period ends, then the account is read-only and its data is deleted after 90
            days.
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="destructive"
              disabled={renewal.isPending}
              onClick={() => renewal.mutate(false, { onSuccess: () => setIsConfirming(false) })}
            >
              {renewal.isPending ? 'Cancelling…' : 'Yes, cancel'}
            </Button>
            <Button type="button" variant="ghost" disabled={renewal.isPending} onClick={() => setIsConfirming(false)}>
              Back
            </Button>
          </div>
        </>
      ) : (
        <Button type="button" variant="ghost" onClick={() => setIsConfirming(true)}>
          Cancel plan
        </Button>
      )}
      {renewal.error && <p role="alert" className="text-body-sm text-destructive">{renewal.error.message}</p>}
    </div>
  )
}
