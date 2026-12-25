import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { CircleCheckIcon, LoaderCircleIcon } from 'lucide-react'
import { useId } from 'react'

import { Button } from '@/shared/components/ui/button'
import { useConnectionLock, WriteLockContext } from '@/shared/hooks'
import { t, tx } from '@/shared/i18n'
import { formatDateTime } from '@/shared/lib'

import { useCheckPaymentMethod } from '../api/whatsapp-connection-mutations'
import { whatsAppConnectionQueries } from '../api/whatsapp-connection-queries'

// Payment methods have no API: the business adds one in WhatsApp Manager
const WHATSAPP_MANAGER_URL = 'https://business.facebook.com/wa/manage/home/'

// Shown wherever what Meta bills is at hand: why it needs a payment method, where to add one, and
// a check once it's added, which says what it found. Nothing without a connected number, or with a
// payment method nobody just checked for here
export function PaymentMethodCard() {
  const { data: connection } = useQuery(whatsAppConnectionQueries.detail())
  const check = useCheckPaymentMethod()
  const titleId = useId()

  if (connection?.status !== 'ACTIVE') return null
  const isReady = connection.payment_method_ready
  if (isReady && check.isIdle) return null
  // While this check runs, the live stream can say it first: the card waits for the answer
  if (isReady && !check.isPending) {
    return (
      <output className="flex w-full items-center gap-2 rounded-xl border bg-card p-4 text-body-sm">
        <CircleCheckIcon aria-hidden="true" className="size-5 shrink-0 text-primary" />
        {t('Payment method confirmed.')}{connection.templates_enabled && t(' You can send templates now.')}
      </output>
    )
  }

  const checkedAt = connection.payment_method_checked_at

  return (
    <section aria-labelledby={titleId} className="flex w-full flex-col items-start gap-2 rounded-xl border bg-card p-4">
      <h2 id={titleId} className="text-body font-medium">
        {t('Add a payment method at Meta')}
      </h2>
      <p className="text-body-sm text-muted-foreground">
        {t('WhatsApp bills your business directly for templates, and for other messages after the free 1,000 a month. The price depends on the message\'s category and the recipient\'s country. Without a payment method, templates and alerts to your team can\'t be sent. In WhatsApp Manager\'s Overview, press “Add payment method”, then check again here.')}
      </p>
      <div className="flex flex-wrap gap-2">
        <PaymentMethodActions check={check} />
      </div>
      {/* What this check answered, not the card's state: a refused send can bring the card back later */}
      {check.data?.payment_method_ready === false ? (
        <NoneYet />
      ) : (
        checkedAt && (
          <small className="text-muted-foreground">
            {tx('None found when last checked, {time}', { time: <time dateTime={checkedAt}>{formatDateTime(checkedAt)}</time> })}
          </small>
        )
      )}
      {check.error && <CheckFailed error={check.error} />}
    </section>
  )
}

// Above every page while the plan needs a payment method at Meta and Meta shows none: nothing is saved or sent
// until it does. canConnect: whether this person may connect the number
export function CardNeededBanner({ canConnect }: { canConnect: boolean }) {
  const { data: connection } = useQuery(whatsAppConnectionQueries.detail())
  const check = useCheckPaymentMethod()
  const isConnected = connection?.status === 'ACTIVE'

  return (
    <div role="alert" className="flex flex-wrap items-center gap-2 border-b bg-destructive/10 px-4 py-2">
      <p className="text-body-sm text-destructive">
        {t('Your plan needs a payment method at Meta. Until there is one, you can read, but nothing is saved or sent.')}
      </p>
      {isConnected ? (
        <>
          <PaymentMethodActions check={check} size="sm" />
          {check.data?.payment_method_ready === false && <NoneYet />}
          {check.error && <CheckFailed error={check.error} />}
        </>
      ) : (
        connection &&
        canConnect && (
          <Button asChild size="sm" variant="outline">
            <Link to="/whatsapp">{t('Connect your number')}</Link>
          </Button>
        )
      )}
    </div>
  )
}

// Where a payment method is added, and the check once it is. The check works while the card lock holds the rest
function PaymentMethodActions({ check, size }: { check: ReturnType<typeof useCheckPaymentMethod>; size?: 'sm' }) {
  const lock = useConnectionLock()

  return (
    <>
      <Button asChild size={size}>
        <a href={WHATSAPP_MANAGER_URL} target="_blank" rel="noreferrer">
          {t('Open WhatsApp Manager')}
        </a>
      </Button>
      <WriteLockContext value={lock}>
        <Button writes type="button" size={size} variant="outline" onClick={() => check.mutate()} disabled={check.isPending}>
          {check.isPending && <LoaderCircleIcon data-icon="inline-start" aria-hidden="true" className="animate-spin" />}
          {check.isPending ? t('Checking…') : t('Check again')}
        </Button>
      </WriteLockContext>
    </>
  )
}

function NoneYet() {
  return (
    <output className="text-body-sm">
      {t('Meta shows no payment method yet. If you just added it, check again in a few minutes.')}
    </output>
  )
}

function CheckFailed({ error }: { error: Error }) {
  return (
    <p role="alert" className="text-body-sm text-destructive">
      {t('Couldn\'t check: {message}', { message: error.message })}
    </p>
  )
}
