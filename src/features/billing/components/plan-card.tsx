import { useSuspenseQuery } from '@tanstack/react-query'
import { CheckIcon, LoaderCircleIcon } from 'lucide-react'
import { useId, useState } from 'react'

import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Label } from '@/shared/components/ui/label'
import { formatMoney, formatShortDate } from '@/shared/lib'

import { useSetRenewal, useStartCheckout } from '../api/billing-mutations'
import { billingQueries } from '../api/billing-queries'
import { isReadOnly, periodNote, type Entitlements } from '../model/entitlements'

const STATUS_LABELS = {
  PILOT: 'Pilot',
  ACTIVE: 'Active',
  PAST_DUE: 'Payment due',
  READ_ONLY: 'Read-only',
  CANCELED: 'Cancelled',
} satisfies Record<NonNullable<Entitlements['status']>, string>

// The plan and what it costs, drawn like the public pages' offer: the price, what it includes and one call to
// action. Paying and cancelling never lock: they are how a read-only account comes back
export function PlanCard() {
  const { data: entitlements } = useSuspenseQuery(billingQueries.entitlements())
  const { status, plan, takes_payment, offers_setup } = entitlements
  const pay = useStartCheckout()
  const [withSetup, setWithSetup] = useState(false)
  const setupId = useId()

  if (!plan) return <p className="text-muted-foreground">There is no plan on sale yet. Contact Urpi.</p>

  const total = Number(plan.price) + (offers_setup && withSetup ? Number(plan.setup_price) : 0)
  const includes = [
    `${plan.messages_per_month} agent messages a month`,
    `Up to ${plan.seats} people`,
    'Every module of your business type',
    'Your team’s replies are never counted',
  ]

  return (
    <section aria-label="Your plan" className="flex w-full flex-col items-start gap-4 rounded-xl border bg-card p-6">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <h2 className="text-h1">{plan.name}</h2>
        {status && <Badge variant={isOverdue(entitlements) ? 'destructive' : 'secondary'}>{STATUS_LABELS[status]}</Badge>}
      </div>
      <p>
        <span className="font-heading text-h1">{formatMoney(plan.price, plan.currency)}</span>{' '}
        <span className="text-body-sm text-muted-foreground">a month, IVA included</span>
      </p>
      <ul className="flex flex-col gap-1">
        {includes.map((line) => (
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
      <p className="text-body-sm text-muted-foreground">{standing(entitlements)}</p>

      {takes_payment ? (
        <>
          {offers_setup && (
            <div className="flex items-center gap-2">
              <Checkbox id={setupId} checked={withSetup} onCheckedChange={(checked) => setWithSetup(checked === true)} />
              <Label htmlFor={setupId}>Set it up for me, once: {formatMoney(plan.setup_price, plan.currency)}</Label>
            </div>
          )}
          <Button
            type="button"
            size="lg"
            variant="secondary"
            disabled={pay.isPending}
            onClick={() => pay.mutate(withSetup)}
          >
            {pay.isPending && <LoaderCircleIcon data-icon="inline-start" aria-hidden="true" className="animate-spin" />}
            {pay.isPending ? 'Opening Payphone…' : `Pay ${formatMoney(total.toFixed(2), plan.currency)}`}
          </Button>
          {pay.error && <p role="alert" className="text-body-sm text-destructive">{pay.error.message}</p>}
        </>
      ) : (
        <p className="text-body-sm">You can pay the next month in the 5 days before this one ends.</p>
      )}

      {/* Only a running paid period can be cancelled: a pilot just ends, and a lapsed plan has ended */}
      {status === 'ACTIVE' && <RenewalControl cancels={entitlements.cancel_at_period_end} />}
    </section>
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
