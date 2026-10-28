import { Link, useMatchRoute, type LinkProps } from '@tanstack/react-router'
import { FileTextIcon, MessagesSquareIcon, PhoneIcon, type LucideIcon } from 'lucide-react'

import { CombinationMark } from '@/shared/components/brand/combination-mark'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from '@/shared/components/ui/sidebar'

interface NavItem {
  to: LinkProps['to']
  label: string
  icon: LucideIcon
}

const NAV_ITEMS: NavItem[] = [
  { to: '/chats', label: 'Chats', icon: MessagesSquareIcon },
  { to: '/whatsapp', label: 'WhatsApp number', icon: PhoneIcon },
  { to: '/templates', label: 'Message templates', icon: FileTextIcon },
]

export function AppSidebar() {
  const matchRoute = useMatchRoute()
  const { setOpenMobile } = useSidebar()

  // Going to a page closes the phone sheet, which would stay over it (on desktop this changes nothing)
  function handleNavigate() {
    setOpenMobile(false)
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 flex-row items-center gap-1">
        {/* A plain link, not a menu button: no hover background, and the logo keeps its own size, 48px
            tall and 10px in from the link's edge. Hidden when the sidebar is collapsed */}
        <Link
          to="/"
          aria-label="Urpi, home"
          onClick={handleNavigate}
          className="flex h-12 items-center rounded-md pl-2.5 text-primary outline-hidden ring-sidebar-ring group-data-[collapsible=icon]:hidden focus-visible:ring-2 dark:text-sidebar-foreground"
        >
          <CombinationMark aria-hidden="true" className="h-12 w-auto shrink-0" />
        </Link>
        {/* Centered in what the logo leaves. Not in the phone sheet: a link or a tap outside closes it */}
        <SidebarTrigger className="mx-auto max-md:hidden" />
      </SidebarHeader>
      <SidebarContent>
        {/* Collapsed, 16px side padding centers the 32px buttons in the 64px rail, under the trigger.
            Padding animates with the rail's width (200ms, linear), so the icons slide instead of jumping */}
        <SidebarGroup className="transition-[padding] duration-200 ease-linear group-data-[collapsible=icon]:px-4">
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => (
                <SidebarMenuItem key={item.label}>
                  {/* fuzzy: /chats stays active on /chats/$chatId */}
                  <SidebarMenuButton
                    asChild
                    isActive={Boolean(matchRoute({ to: item.to, fuzzy: true }))}
                    tooltip={item.label}
                  >
                    <Link to={item.to} onClick={handleNavigate}>
                      <item.icon aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
