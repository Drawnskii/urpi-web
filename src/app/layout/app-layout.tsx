import { useQuery } from '@tanstack/react-query'
import { Navigate, Outlet, useLocation } from '@tanstack/react-router'

import { AnnouncementBanner } from '@/features/announcements'
import { SupportBanner, supportQueries } from '@/features/support'
import { canOpen, isSupport, useCurrentTenant } from '@/features/tenants'
import { WriteLockContext } from '@/shared/hooks'

import { useLiveEvents } from '../live-events'
import { AppShell } from './app-shell'

const VIEW_ONLY = 'View only: switch to act'

// Every signed-in page: the shell around it, and the business's live stream underneath. A page the
// member's role doesn't open sends them to the chats: on arriving, and when the role changes under them
export function AppLayout() {
  useLiveEvents() // one stream per tab, whichever page is open
  const tenant = useCurrentTenant()
  const pathname = useLocation({ select: (location) => location.pathname })
  const isVisit = isSupport(tenant)
  const { data: session } = useQuery({ ...supportQueries.session(), enabled: isVisit })
  // Until the session says it may write, a support visit saves nothing
  const lock = isVisit && session?.mode !== 'ACT' ? VIEW_ONLY : null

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
          Urpi suspended this business: you can read, but nothing is saved or sent. Contact Urpi.
        </p>
      )}
      <WriteLockContext value={lock}>
        {canOpen(tenant, pathname) ? <Outlet /> : <Navigate to="/chats" replace />}
      </WriteLockContext>
    </AppShell>
  )
}
