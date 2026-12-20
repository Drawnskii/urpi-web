import { Navigate, Outlet, useLocation } from '@tanstack/react-router'

import { canOpen, useCurrentTenant } from '@/features/tenants'

import { useLiveEvents } from '../live-events'
import { AppShell } from './app-shell'

// Every signed-in page: the shell around it, and the business's live stream underneath. A page the
// member's role doesn't open sends them to the chats: on arriving, and when the role changes under them
export function AppLayout() {
  useLiveEvents() // one stream per tab, whichever page is open
  const tenant = useCurrentTenant()
  const pathname = useLocation({ select: (location) => location.pathname })

  return (
    <AppShell>
      {tenant?.suspended && (
        <p role="alert" className="border-b bg-destructive/10 px-4 py-2 text-body-sm text-destructive">
          Urpi suspended this business: you can read, but nothing is saved or sent. Contact Urpi.
        </p>
      )}
      {canOpen(tenant, pathname) ? <Outlet /> : <Navigate to="/chats" replace />}
    </AppShell>
  )
}
