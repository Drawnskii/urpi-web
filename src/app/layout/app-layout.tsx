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

  return <AppShell>{canOpen(tenant, pathname) ? <Outlet /> : <Navigate to="/chats" replace />}</AppShell>
}
