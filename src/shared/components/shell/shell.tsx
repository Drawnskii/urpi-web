import type { CSSProperties, ReactNode } from 'react'

import { CONTENT_ID, SkipLink } from '@/shared/components/skip-link'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/shared/components/ui/sidebar'
import { cn } from '@/shared/lib/utils'

import { ThemeToggle } from './theme-toggle'

// A header button's own 48px square: equal space on both sides
const HEADER_SLOT = 'flex size-12 shrink-0 items-center justify-center'

interface ShellProps {
  /** A ShellSidebar */
  sidebar: ReactNode
  /** Above the header, on screen however far the page scrolls */
  banner?: ReactNode
  /** A button of the header, before the theme's */
  action?: ReactNode
  children: ReactNode
}

/** An app's frame: the sidebar (a sheet on phones) and the page in the inset, which scrolls on its own */
export function Shell({ sidebar, banner, action, children }: ShellProps) {
  return (
    // Narrower than shadcn's 16rem when open (the longest label is "Message templates"); wider than
    // its 3rem when collapsed, with 16px on each side of the icons
    <SidebarProvider style={{ '--sidebar-width': '13rem', '--sidebar-width-icon': '4rem' } as CSSProperties}>
      <SkipLink />
      {sidebar}
      <SidebarInset className="h-svh overflow-hidden">
        {banner}
        <header className="flex h-12 shrink-0 items-center border-b">
          {/* The trigger is for phones only: there the sidebar is a closed sheet, with no trigger of its own */}
          <div className={cn(HEADER_SLOT, 'md:hidden')}>
            <SidebarTrigger />
          </div>
          <div className={cn(HEADER_SLOT, 'ml-auto')}>{action}</div>
          <div className={HEADER_SLOT}>
            <ThemeToggle />
          </div>
        </header>
        {/* Each page's root takes flex-1 to fill it top to bottom; long pages scroll here */}
        <div id={CONTENT_ID} tabIndex={-1} className="flex min-h-0 flex-1 flex-col overflow-auto outline-none">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
