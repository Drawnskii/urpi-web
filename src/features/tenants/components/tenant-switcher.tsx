import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { CheckIcon, ChevronsUpDownIcon, PlusIcon } from 'lucide-react'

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

import { tenantQueries } from '../api/tenant-queries'
import { useCurrentTenant } from '../hooks/use-current-tenant'
import { setCurrentTenant } from '../model/current-tenant-store'
import { isSupport, roleLabel, tenantInitial, type UserTenant } from '../model/tenant'

interface TenantSwitcherProps {
  // The new business is remembered already. Every cached chat and template is the old business's,
  // and the live stream is per business: the app reloads to start clean
  onTenantChange: (tenantId: string) => void
  onNewBusiness: () => void
}

interface TenantMarkProps {
  tenant: UserTenant
  logo?: string | null
  className: string
}

// The business's logo in a square, or its initial
function TenantMark({ tenant, logo, className }: TenantMarkProps) {
  return (
    <span aria-hidden="true" className={className}>
      {logo ? <img src={logo} alt="" className="size-full rounded-[inherit] bg-background object-contain" /> : tenantInitial(tenant)}
    </span>
  )
}

// shadcn's sidebar-07 team switcher: which business the user is working in, the others, and a way
// to add one. Collapsed, only the current business's initial shows
export function TenantSwitcher({ onTenantChange, onNewBusiness }: TenantSwitcherProps) {
  const { data: tenants } = useSuspenseQuery(tenantQueries.list())
  const current = useCurrentTenant()
  const { isMobile } = useSidebar()
  // The current business's only: the others show their initial
  const { data: details } = useQuery({ ...tenantQueries.details(), enabled: current !== null })

  function handleSelect(selectedId: string) {
    if (selectedId === current?.tenant_id) return
    setCurrentTenant(selectedId)
    onTenantChange(selectedId)
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              tooltip={current?.name ?? t('Business')}
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              {current ? (
                <TenantMark
                  tenant={current}
                  logo={details?.logo}
                  className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary font-heading text-sidebar-primary-foreground"
                />
              ) : (
                <span className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg border border-dashed">
                  <PlusIcon aria-hidden="true" />
                </span>
              )}
              <span className="grid flex-1 text-left leading-tight">
                <span className="truncate font-heading font-medium">{current?.name ?? t('No business yet')}</span>
                {current && <span className="truncate font-mono text-caption">{roleLabel(current.role)}</span>}
              </span>
              {/* Not an aria-label, which would replace the name and role the button shows */}
              <span className="sr-only">{current ? t('Switch business') : t('Choose a business')}</span>
              <ChevronsUpDownIcon aria-hidden="true" className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-56" align="start" side={isMobile ? 'bottom' : 'right'} sideOffset={4}>
            <DropdownMenuLabel className="text-caption text-muted-foreground">{t('Businesses')}</DropdownMenuLabel>
            {tenants.map((tenant) => (
              <DropdownMenuItem key={tenant.tenant_id} onSelect={() => handleSelect(tenant.tenant_id)} className="gap-2 p-2">
                <TenantMark
                  tenant={tenant}
                  className="flex size-6 shrink-0 items-center justify-center rounded-md border font-heading text-caption"
                />
                <span className="truncate">{tenant.name}</span>
                {tenant.tenant_id === current?.tenant_id && <CheckIcon aria-label={t('Current')} className="ml-auto" />}
              </DropdownMenuItem>
            ))}
            {!isSupport(current) && (
              <>
                {tenants.length > 0 && <DropdownMenuSeparator />}
                <DropdownMenuItem onSelect={onNewBusiness} className="gap-2 p-2">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-md border bg-transparent">
                    <PlusIcon aria-hidden="true" className="size-4" />
                  </span>
                  <span className="font-medium text-muted-foreground">{t('Add business')}</span>
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
