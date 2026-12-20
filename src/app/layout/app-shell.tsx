import { useSuspenseQuery } from '@tanstack/react-query'
import type { CSSProperties, ReactNode } from 'react'

import { authQueries } from '@/features/auth'
import { NotificationBell } from '@/features/notifications'
import { useCurrentTenantId } from '@/features/tenants'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/shared/components/ui/sidebar'
import { cn } from '@/shared/lib/utils'

import { AppSidebar } from './app-sidebar'
import { ThemeToggle } from './theme-toggle'

// A header button's own 48px square: equal space on both sides
const HEADER_SLOT = 'flex size-12 shrink-0 items-center justify-center'

interface AppShellProps {
  banner?: ReactNode // above the header, on screen however far the page scrolls
  showsNotifications?: boolean // a support visit has none of its own
  children: ReactNode
}

// Every page: the sidebar (a sheet on phones) and the page in the inset, which scrolls on its own
export function AppShell({ banner, showsNotifications = true, children }: AppShellProps) {
  // Notifications are a business's: none before the user has one (onboarding)
  const tenantId = useCurrentTenantId()
  const { data: user } = useSuspenseQuery(authQueries.me())

  return (
    // Narrower than shadcn's 16rem when open (the longest label is "Message templates"); wider than
    // its 3rem when collapsed, with 16px on each side of the icons
    <SidebarProvider style={{ '--sidebar-width': '13rem', '--sidebar-width-icon': '4rem' } as CSSProperties}>
      <AppSidebar />
      <SidebarInset className="h-svh overflow-hidden">
        {banner}
        <header className="flex h-12 shrink-0 items-center border-b">
          {/* The trigger is for phones only: there the sidebar is a closed sheet, with no trigger of its own */}
          <div className={cn(HEADER_SLOT, 'md:hidden')}>
            <SidebarTrigger />
          </div>
          <div className={cn(HEADER_SLOT, 'ml-auto')}>{tenantId && showsNotifications && <NotificationBell userId={user.id} />}</div>
          <div className={HEADER_SLOT}>
            <ThemeToggle />
          </div>
        </header>
        {/* Each page's root takes flex-1 to fill it top to bottom; long pages scroll here */}
        <div className="flex min-h-0 flex-1 flex-col overflow-auto">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
