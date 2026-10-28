import type { CSSProperties, ReactNode } from 'react'

import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/shared/components/ui/sidebar'

import { AppSidebar } from './app-sidebar'
import { ThemeToggle } from './theme-toggle'

interface AppShellProps {
  children: ReactNode
}

// Every page: the sidebar (a sheet on phones) and the page in the inset, which scrolls on its own
export function AppShell({ children }: AppShellProps) {
  return (
    // Narrower than shadcn's 16rem when open (the longest label is "Message templates"); wider than
    // its 3rem when collapsed, with 16px on each side of the icons
    <SidebarProvider style={{ '--sidebar-width': '13rem', '--sidebar-width-icon': '4rem' } as CSSProperties}>
      <AppSidebar />
      <SidebarInset className="h-svh overflow-hidden">
        <header className="flex h-12 shrink-0 items-center border-b">
          {/* Each button centered in its own 48px square: equal space on both sides. The trigger is for
              phones only: there the sidebar is a closed sheet, with no trigger of its own */}
          <div className="flex size-12 shrink-0 items-center justify-center md:hidden">
            <SidebarTrigger />
          </div>
          <div className="ml-auto flex size-12 shrink-0 items-center justify-center">
            <ThemeToggle />
          </div>
        </header>
        {/* Each page's root takes flex-1 to fill it top to bottom; long pages scroll here */}
        <div className="flex min-h-0 flex-1 flex-col overflow-auto">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
