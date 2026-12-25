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
import { t } from '@/shared/i18n'

interface NavItem {
  to: NonNullable<LinkProps['to']>
  label: string
  icon: LucideIcon
}

const NAV_ITEMS: NavItem[] = [
  { to: '/chats', label: t('Chats'), icon: MessagesSquareIcon },
  { to: '/clients', label: t('Clients'), icon: UsersIcon },
  { to: '/calendar', label: t('Calendar'), icon: CalendarDaysIcon },
  { to: '/orders', label: t('Orders'), icon: ShoppingBagIcon },
  { to: '/payments', label: t('Payments'), icon: BanknoteIcon },
  { to: '/deals', label: t('Deals'), icon: HandshakeIcon },
  { to: '/knowledge', label: t('Knowledge'), icon: BookOpenIcon },
  { to: '/agent', label: t('Agent'), icon: BotIcon },
  { to: '/whatsapp', label: t('WhatsApp number'), icon: PhoneIcon },
  { to: '/templates', label: t('Message templates'), icon: FileTextIcon },
  { to: '/saved-replies', label: t('Saved replies'), icon: MessageSquareTextIcon },
  { to: '/notifications', label: t('Notifications'), icon: BellIcon },
  { to: '/business', label: t('Business'), icon: StoreIcon },
  { to: '/billing', label: t('Billing'), icon: CreditCardIcon },
]

// Every cached chat and template is the old business's, and the stream is per business: a reload
// starts clean. Switching is rare, so the reload is fine
function handleTenantChange() {
  window.location.assign('/chats')
}

// The receipts that wait for a member, on the menu entry of the payments
function ToConfirmBadge() {
  const waiting = usePaymentsToConfirm()
  return waiting > 0 ? <SidebarMenuBadge aria-label={t('{waiting} to confirm', { waiting })}>{waiting}</SidebarMenuBadge> : null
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
