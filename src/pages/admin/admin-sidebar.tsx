import {
  ChartColumnIcon,
  HistoryIcon,
  ReceiptTextIcon,
  SettingsIcon,
  StoreIcon,
  type LucideIcon,
} from 'lucide-react'

import { AdminLink, useAdminSignOut, type AdminRoute } from '@/features/platform'
import { AccountMenu } from '@/shared/components/shell/account-menu'
import { ShellSidebar } from '@/shared/components/shell/shell-sidebar'

interface NavItem {
  href: string
  label: string
  icon: LucideIcon
  /** The pages it stays active on */
  pages: AdminRoute['page'][]
}

const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Businesses', icon: StoreIcon, pages: ['tenants', 'tenant'] },
  { href: '/invoicing', label: 'Invoicing', icon: ReceiptTextIcon, pages: ['invoicing'] },
  { href: '/stats', label: 'Statistics', icon: ChartColumnIcon, pages: ['stats'] },
  { href: '/config', label: 'Configuration', icon: SettingsIcon, pages: ['config'] },
  { href: '/audit', label: 'Audit log', icon: HistoryIcon, pages: ['audit'] },
]

interface AdminSidebarProps {
  page: AdminRoute['page']
  /** The staff member's: the backend gives no name */
  email: string
}

/** The admin app's pages, and who of Urpi's team is signed in */
export function AdminSidebar({ page, email }: AdminSidebarProps) {
  const signOut = useAdminSignOut()

  return (
    <ShellSidebar
      renderHome={(props) => <AdminLink href="/" {...props} />}
      items={NAV_ITEMS.map(({ href, label, icon, pages }) => {
        const isActive = pages.includes(page)
        return {
          label,
          icon,
          isActive,
          renderLink: (props) => <AdminLink href={href} aria-current={isActive ? 'page' : undefined} {...props} />,
        }
      })}
      footer={<AccountMenu name={email} email={email} logout={signOut} />}
    />
  )
}
