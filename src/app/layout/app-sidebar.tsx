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
import { ShellSidebar } from '@/shared/components/shell/shell-sidebar'
import { SidebarMenuBadge, useSidebar } from '@/shared/components/ui/sidebar'

interface NavItem {
  to: NonNullable<LinkProps['to']>
  label: string
  icon: LucideIcon
}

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

  function handleNewBusiness() {
    setOpenMobile(false)
    void navigate({ to: '/onboarding' })
  }

  return (
    <ShellSidebar
      renderHome={(props) => <Link to="/dashboard" {...props} />}
      // The app's logo is Urpi's; the business the user works in is its own block under it
      switcher={<TenantSwitcher onTenantChange={handleTenantChange} onNewBusiness={handleNewBusiness} />}
      items={NAV_ITEMS.filter((item) => canOpen(tenant, item.to)).map(({ to, label, icon }) => ({
        label,
        icon,
        // fuzzy: /chats stays active on /chats/$chatId
        isActive: Boolean(matchRoute({ to, fuzzy: true })),
        renderLink: (props) => <Link to={to} {...props} />,
        badge: to === '/payments' && <ToConfirmBadge />,
      }))}
      // A support visit leaves with its banner's Exit, not by signing out
      footer={!isSupport(tenant) && <UserMenu />}
    />
  )
}
