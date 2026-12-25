import { Link, useMatchRoute, useNavigate, type LinkProps } from '@tanstack/react-router'
import {
  BanknoteIcon,
  BellIcon,
  BookOpenIcon,
  BotIcon,
  CalendarDaysIcon,
  CreditCardIcon,
  FileTextIcon,
  HandshakeIcon,
  MessageSquareTextIcon,
  MessagesSquareIcon,
  PhoneIcon,
  ShoppingBagIcon,
  StoreIcon,
  UsersIcon,
  type LucideIcon,
} from 'lucide-react'

import { UserMenu } from '@/features/auth'
import { usePaymentsToConfirm } from '@/features/payments'
import { canOpen, isSupport, TenantSwitcher, useCurrentTenant } from '@/features/tenants'
import { CombinationMark } from '@/shared/components/brand/combination-mark'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from '@/shared/components/ui/sidebar'

interface NavItem {
  to: NonNullable<LinkProps['to']>
  label: string
  icon: LucideIcon
}

// Collapsed, 16px side padding centers the 32px buttons in the 64px rail, under the trigger.
// Padding animates with the rail's width (200ms, linear), so the icons slide instead of jumping
const RAIL_PADDING = 'transition-[padding] duration-200 ease-linear group-data-[collapsible=icon]:px-4'

const NAV_ITEMS: NavItem[] = [
  { to: '/chats', label: 'Chats', icon: MessagesSquareIcon },
  { to: '/clients', label: 'Clients', icon: UsersIcon },
  { to: '/calendar', label: 'Calendar', icon: CalendarDaysIcon },
  { to: '/orders', label: 'Orders', icon: ShoppingBagIcon },
  { to: '/payments', label: 'Payments', icon: BanknoteIcon },
  { to: '/deals', label: 'Deals', icon: HandshakeIcon },
  { to: '/knowledge', label: 'Knowledge', icon: BookOpenIcon },
  { to: '/agent', label: 'Agent', icon: BotIcon },
  { to: '/whatsapp', label: 'WhatsApp number', icon: PhoneIcon },
  { to: '/templates', label: 'Message templates', icon: FileTextIcon },
  { to: '/saved-replies', label: 'Saved replies', icon: MessageSquareTextIcon },
  { to: '/notifications', label: 'Notifications', icon: BellIcon },
  { to: '/business', label: 'Business', icon: StoreIcon },
  { to: '/billing', label: 'Billing', icon: CreditCardIcon },
]

// Every cached chat and template is the old business's, and the stream is per business: a reload
// starts clean. Switching is rare, so the reload is fine
function handleTenantChange() {
  window.location.assign('/chats')
}

// The receipts that wait for a member, on the menu entry of the payments
function ToConfirmBadge() {
  const waiting = usePaymentsToConfirm()
  return waiting > 0 ? <SidebarMenuBadge aria-label={`${waiting} to confirm`}>{waiting}</SidebarMenuBadge> : null
}

export function AppSidebar() {
  const matchRoute = useMatchRoute()
  const navigate = useNavigate()
  const { setOpenMobile } = useSidebar()
  const tenant = useCurrentTenant()

  // Going to a page closes the phone sheet, which would stay over it (on desktop this changes nothing)
  function handleNavigate() {
    setOpenMobile(false)
  }

  function handleNewBusiness() {
    handleNavigate()
    void navigate({ to: '/onboarding' })
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 flex-row items-center gap-1">
        {/* A plain link, not a menu button: no hover background, and the logo keeps its own size, 48px
            tall and 10px in from the link's edge. Hidden when the sidebar is collapsed */}
        <Link
          to="/dashboard"
          aria-label="Urpi, home"
          onClick={handleNavigate}
          className="flex h-12 items-center rounded-md pl-2.5 text-primary outline-hidden ring-sidebar-ring group-data-[collapsible=icon]:hidden focus-visible:ring-2 dark:text-sidebar-foreground"
        >
          <CombinationMark aria-hidden="true" className="h-12 w-auto shrink-0" />
        </Link>
        {/* Centered in what the logo leaves, and 9px down, on the middle of its letters: the pigeon is above them.
            Not in the phone sheet: a link or a tap outside closes it */}
        <SidebarTrigger className="relative top-2.25 mx-auto max-md:hidden" />
      </SidebarHeader>
      {/* The app's logo is Urpi's; the business the user works in is its own block under it.
          Where the user works first, who they are last (the footer) */}
      <SidebarGroup className={RAIL_PADDING}>
        <TenantSwitcher onTenantChange={handleTenantChange} onNewBusiness={handleNewBusiness} />
      </SidebarGroup>
      <SidebarSeparator className="mx-0" />
      <SidebarContent>
        <SidebarGroup className={RAIL_PADDING}>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.filter((item) => canOpen(tenant, item.to)).map((item) => (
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
                  {item.to === '/payments' && <ToConfirmBadge />}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {/* A support visit leaves with its banner's Exit, not by signing out */}
      <SidebarFooter className={RAIL_PADDING}>{!isSupport(tenant) && <UserMenu />}</SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
