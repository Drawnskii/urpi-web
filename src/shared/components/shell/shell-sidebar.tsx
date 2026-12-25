import type { LucideIcon } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'

import { CombinationMark } from '@/shared/components/brand/combination-mark'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from '@/shared/components/ui/sidebar'
import { useDocumentTitle } from '@/shared/hooks'
import { t } from '@/shared/i18n'

// What a link of the sidebar is given
interface ShellLinkProps {
  className?: string
  'aria-label'?: string
  onClick: () => void
  children: ReactNode
}

// Each app has its own router, so it draws its links: (props) => <Link to="/chats" {...props} />
type RenderLink = (props: ShellLinkProps) => ReactElement

interface ShellNavItem {
  label: string
  icon: LucideIcon
  isActive: boolean
  renderLink: RenderLink
  badge?: ReactNode
}

interface ShellSidebarProps {
  /** Where the logo goes */
  renderHome: RenderLink
  items: ShellNavItem[]
  /** Under the logo: what the user works in */
  switcher?: ReactNode
  /** At the bottom: who the user is */
  footer: ReactNode
}

// Collapsed, 16px side padding centers the 32px buttons in the 64px rail, under the trigger.
// Padding animates with the rail's width (200ms, linear), so the icons slide instead of jumping
const RAIL_PADDING = 'transition-[padding] duration-200 ease-linear group-data-[collapsible=icon]:px-4'

/** An app's sidebar: the logo, the pages and who is signed in */
export function ShellSidebar({ renderHome, items, switcher, footer }: ShellSidebarProps) {
  const { setOpenMobile } = useSidebar()
  // Here, and not on each page: the link of the page on screen already has its name
  useDocumentTitle(items.find((item) => item.isActive)?.label)

  // Going to a page closes the phone sheet, which would stay over it (on desktop this changes nothing)
  function handleNavigate() {
    setOpenMobile(false)
  }

  return (
    <Sidebar collapsible="icon">
      <nav aria-label={t('Main navigation')} className="flex size-full min-h-0 flex-col">
        <SidebarHeader className="h-16 flex-row items-center gap-1">
          {/* A plain link, not a menu button: no hover background, and the logo keeps its own size, 48px
              tall and 10px in from the link's edge. Hidden when the sidebar is collapsed */}
          {renderHome({
            'aria-label': t('Urpi, home'),
            onClick: handleNavigate,
            className:
              'flex h-12 items-center rounded-md pl-2.5 text-primary outline-hidden ring-sidebar-ring group-data-[collapsible=icon]:hidden focus-visible:ring-2 dark:text-sidebar-foreground',
            children: <CombinationMark aria-hidden="true" className="h-12 w-auto shrink-0" />,
          })}
          {/* Centered in what the logo leaves, and 9px down, on the middle of its letters: the pigeon is above them.
              Not in the phone sheet: a link or a tap outside closes it */}
          <SidebarTrigger className="relative top-2.25 mx-auto max-md:hidden" />
        </SidebarHeader>
        {/* The line parts what the user works in from the pages: none without it */}
        {switcher && (
          <>
            <SidebarGroup className={RAIL_PADDING}>{switcher}</SidebarGroup>
            <SidebarSeparator className="mx-0" />
          </>
        )}
        <SidebarContent>
          <SidebarGroup className={RAIL_PADDING}>
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map(({ label, icon: Icon, isActive, renderLink, badge }) => (
                  <SidebarMenuItem key={label}>
                    <SidebarMenuButton asChild isActive={isActive} tooltip={label}>
                      {renderLink({
                        onClick: handleNavigate,
                        children: (
                          <>
                            <Icon aria-hidden="true" />
                            <span>{label}</span>
                          </>
                        ),
                      })}
                    </SidebarMenuButton>
                    {badge}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className={RAIL_PADDING}>{footer}</SidebarFooter>
      </nav>
      <SidebarRail />
    </Sidebar>
  )
}
