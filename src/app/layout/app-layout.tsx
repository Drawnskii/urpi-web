import { useQuery } from '@tanstack/react-query'
import { Navigate, Outlet, useLocation } from '@tanstack/react-router'

import { AnnouncementBanner } from '@/features/announcements'
import { BillingBanner, billingNotice, billingQueries, type BusinessLock } from '@/features/billing'
import { SupportBanner, supportQueries } from '@/features/support'
import { can, canOpen, isSupport, useCurrentTenant } from '@/features/tenants'
import { CardNeededBanner } from '@/features/whatsapp-connection'
import { ConnectionLockContext, WriteLockContext } from '@/shared/hooks'
import { setCountry, t } from '@/shared/i18n'

import { useLiveEvents } from '../live-events'
import { AppShell } from './app-shell'

const VIEW_ONLY = t('View only: switch to act')
// What each control says while nobody in the business can save anything
const LOCKS: Record<BusinessLock, string> = {
  SUSPENDED: t('Read-only: Urpi suspended this business'),
  PLAN_LAPSED: t('Read-only: your plan has lapsed'),
  CARD_NEEDED: t('Read-only: add a payment method at Meta'),
}

// Every signed-in page: the shell around it, and the business's live stream underneath. A page the
// member's role doesn't open sends them to the chats: on arriving, and when the role changes under them
export function AppLayout() {
  useLiveEvents() // one stream per tab, whichever page is open
  const tenant = useCurrentTenant()
  // Set while rendering, before any page under this one writes a date or an amount
  if (tenant) setCountry(tenant.country)
  const pathname = useLocation({ select: (location) => location.pathname })
  const isVisit = isSupport(tenant)
  const { data: session } = useQuery({ ...supportQueries.session(), enabled: isVisit })
  const { data: entitlements } = useQuery({ ...billingQueries.entitlements(), enabled: tenant !== null })
  const notice = entitlements ? billingNotice(entitlements) : null
  // Until the session says it may write, a support visit saves nothing; nor does anyone while the business is locked
  const visitLock = isVisit && session?.mode !== 'ACT' ? VIEW_ONLY : null
  const lock = entitlements?.lock ? LOCKS[entitlements.lock] : visitLock
  const needsCard = entitlements?.lock === 'CARD_NEEDED'

  return (
    <AppShell
      banner={
        <>
          {tenant && isVisit && <SupportBanner businessName={tenant.name} session={session} />}
          <AnnouncementBanner />
        </>
      }
      showsNotifications={!isVisit}
    >
      {tenant?.suspended && (
        <p role="alert" className="border-b bg-destructive/10 px-4 py-2 text-body-sm text-destructive">
          {t('Urpi suspended this business: you can read, but nothing is saved or sent. Contact Urpi.')}
        </p>
      )}
      {notice && <BillingBanner notice={notice} canPay={can(tenant, 'MANAGE_BILLING') && !isVisit} />}
      {/* Without a card the connection stays open: connecting the number and checking again are the way out */}
      <ConnectionLockContext value={needsCard ? visitLock : undefined}>
        <WriteLockContext value={lock}>
          {needsCard && <CardNeededBanner canConnect={can(tenant, 'MANAGE_WHATSAPP')} />}
          {canOpen(tenant, pathname) ? <Outlet /> : <Navigate to="/chats" replace />}
        </WriteLockContext>
      </ConnectionLockContext>
    </AppShell>
  )
}
