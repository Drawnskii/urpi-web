import { Link } from '@tanstack/react-router'

import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

import type { billingNotice } from '../model/entitlements'

interface BillingBannerProps {
  notice: NonNullable<ReturnType<typeof billingNotice>>
  canPay: boolean // the owner's: everyone else is only told
}

export function BillingBanner({ notice, canPay }: BillingBannerProps) {
  return (
    <p
      role={notice.urgent ? 'alert' : undefined}
      className={cn(
        'border-b px-4 py-2 text-body-sm',
        notice.urgent ? 'bg-destructive/10 text-destructive' : 'bg-muted/40',
      )}
    >
      {notice.text}{' '}
      {canPay && (
        <Link to="/billing" className="font-medium underline underline-offset-4">
          {t('Go to billing')}
        </Link>
      )}
    </p>
  )
}
