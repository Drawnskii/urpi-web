import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useEffect, useId, useRef, useState } from 'react'

import { canOpen, useCurrentTenant } from '@/features/tenants'
import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Label } from '@/shared/components/ui/label'
import { formatTime, whatsappLink } from '@/shared/lib'

import { useRequestAlertCode, useStopAlerts } from '../api/notification-mutations'
import { notificationKeys, notificationQueries } from '../api/notification-queries'
import { alertCosts, usd, type AlertNumber } from '../model/whatsapp-alerts'

// The member's own WhatsApp number for alerts: confirming it by sending a code from it to the
// business number, or stopping; and what the alerts cost the business
export function WhatsAppAlerts() {
  const queryClient = useQueryClient()
  const { data: number } = useSuspenseQuery(notificationQueries.alertNumber())

  // The code arrives from the member's phone: the switches' reasons change with it
  const phone = number.phone_number
  const previousPhone = useRef(phone)
  useEffect(() => {
    if (previousPhone.current === phone) return
    previousPhone.current = phone
    void queryClient.invalidateQueries({ queryKey: notificationKeys.settings() })
    void queryClient.invalidateQueries({ queryKey: notificationKeys.team() })
  }, [phone, queryClient])

  return (
    <div className="flex flex-col items-start gap-3">
      <NumberState number={number} />
      <Costs />
    </div>
  )
}

function NumberState({ number }: { number: AlertNumber }) {
  const stop = useStopAlerts()
  const { phone_number: phone, code, business_phone_number: business } = number

  return (
    <>
      {phone && (
        <>
          <output className="block">
            On: alerts go to {phone}. Your replies there are ignored; write STOP to end them.
          </output>
          <Button type="button" variant="outline" disabled={stop.isPending} onClick={() => stop.mutate()}>
            Stop WhatsApp alerts
          </Button>
          {stop.error && (
            <p role="alert" className="text-body-sm text-destructive">
              {stop.error.message}
            </p>
          )}
        </>
      )}
      {!business ? (
        <NoBusinessNumber />
      ) : code ? (
        <PendingCode code={code} business={business} expiresAt={number.code_expires_at} />
      ) : (
        <CodeRequest business={business} hasNumber={Boolean(phone)} />
      )}
    </>
  )
}

// Alerts come from the business's number: without one there's nothing to confirm yet
function NoBusinessNumber() {
  const tenant = useCurrentTenant()
  if (!canOpen(tenant, '/whatsapp')) {
    return <p>Alerts start once your business’s WhatsApp number is connected: ask its owner.</p>
  }

  return (
    <p>
      <Link to="/whatsapp" className="underline underline-offset-4">
        Connect your business’s WhatsApp number
      </Link>{' '}
      first.
    </p>
  )
}

function CodeRequest({ business, hasNumber }: { business: string; hasNumber: boolean }) {
  const request = useRequestAlertCode()
  const [isAgreed, setIsAgreed] = useState(false)
  const consentId = useId()

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex items-start gap-2">
        <Checkbox id={consentId} checked={isAgreed} onCheckedChange={(checked) => setIsAgreed(checked === true)} />
        <Label htmlFor={consentId} className="leading-snug font-normal">
          Send me alerts on WhatsApp from {business}. I can stop them at any time.
        </Label>
      </div>
      <Button type="button" disabled={!isAgreed || request.isPending} onClick={() => request.mutate()}>
        {request.isPending ? 'Getting a code…' : hasNumber ? 'Use another number' : 'Get a code'}
      </Button>
      {request.error && (
        <p role="alert" className="text-body-sm text-destructive">
          {request.error.message}
        </p>
      )}
    </div>
  )
}

function PendingCode({ code, business, expiresAt }: { code: string; business: string; expiresAt: string | null }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-xl border bg-card p-4">
      <p>
        From the WhatsApp that should get the alerts, send this code to <strong>{business}</strong>:
      </p>
      <p className="font-mono text-title select-all">{code}</p>
      <Button asChild>
        <a href={whatsappLink(business, code)} target="_blank" rel="noreferrer">
          Open WhatsApp
        </a>
      </Button>
      <output className="text-body-sm text-muted-foreground">
        Waiting for your message{expiresAt && <> until {formatTime(expiresAt)}</>}…
      </output>
    </div>
  )
}

function Costs() {
  const { data: settings } = useSuspenseQuery(notificationQueries.settings())
  const { isGuess, messages, usd: total, price, people } = alertCosts(settings.alert_cost)
  const who = `${people} ${people === 1 ? 'person' : 'people'}`

  return (
    <p className="text-body-sm text-muted-foreground">
      Each alert costs about {usd(price, 3)} per person, billed by WhatsApp to your business.{' '}
      {isGuess
        ? `With ${who} and ${messages} alerts a month: about ${usd(total)} a month.`
        : `Last 30 days: ${messages} ${messages === 1 ? 'alert' : 'alerts'}, about ${usd(total)}.`}
    </p>
  )
}
