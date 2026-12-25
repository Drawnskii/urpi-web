import { useSuspenseQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'

import { authQueries } from '@/features/auth'
import { NotificationBell } from '@/features/notifications'
import { useCurrentTenantId } from '@/features/tenants'
import { Shell } from '@/shared/components/shell/shell'

import { AppSidebar } from './app-sidebar'

interface AppShellProps {
  banner?: ReactNode // above the header, on screen however far the page scrolls
  showsNotifications?: boolean // a support visit has none of its own
  children: ReactNode
}

// Every page: the sidebar and the page beside it
export function AppShell({ banner, showsNotifications = true, children }: AppShellProps) {
  // Notifications are a business's: none before the user has one (onboarding)
  const tenantId = useCurrentTenantId()
  const { data: user } = useSuspenseQuery(authQueries.me())

  return (
    <Shell
      sidebar={<AppSidebar />}
      banner={banner}
      action={tenantId && showsNotifications && <NotificationBell userId={user.id} />}
    >
      {children}
    </Shell>
  )
}
