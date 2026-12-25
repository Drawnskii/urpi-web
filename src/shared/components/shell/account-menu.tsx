import { ChevronsUpDownIcon, LogOutIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/shared/components/ui/sidebar'
import { t } from '@/shared/i18n'

interface AccountSummaryProps {
  /** The email again for someone without one */
  name: string
  email: string
}

// Avatar, name and email: on the trigger and again at the top of the menu
function AccountSummary({ name, email }: AccountSummaryProps) {
  return (
    <>
      <Avatar className="size-8 rounded-lg after:rounded-lg">
        <AvatarFallback className="rounded-lg">{name.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>
      <span className="grid flex-1 text-left leading-tight">
        {name !== email && <span className="truncate font-heading font-medium">{name}</span>}
        <span className="truncate font-mono text-caption">{email}</span>
      </span>
    </>
  )
}

interface AccountMenuProps extends AccountSummaryProps {
  /** The mutation that ends the session and leaves the page */
  logout: { isPending: boolean; isError: boolean; mutate: () => void }
  /** More menu items, above "Log out" */
  children?: ReactNode
}

/** shadcn's sidebar-07 nav user: who is signed in, at the bottom of the sidebar, and logging out */
export function AccountMenu({ name, email, logout, children }: AccountMenuProps) {
  const { isMobile } = useSidebar()

  function handleLogoutSelect(event: Event) {
    // Keep the menu open: it says "Logging out…" until the browser leaves for WorkOS
    event.preventDefault()
    logout.mutate()
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              tooltip={name}
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <AccountSummary name={name} email={email} />
              <ChevronsUpDownIcon aria-hidden="true" className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-56" side={isMobile ? 'bottom' : 'right'} align="end" sideOffset={4}>
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left">
                <AccountSummary name={name} email={email} />
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {children}
            <DropdownMenuItem disabled={logout.isPending} onSelect={handleLogoutSelect}>
              <LogOutIcon aria-hidden="true" />
              {logout.isPending ? t('Logging out…') : t('Log out')}
            </DropdownMenuItem>
            {logout.isError && (
              <p role="alert" className="px-2 py-1 text-body-sm text-destructive">
                {t('Couldn\'t log out. Try again.')}
              </p>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
