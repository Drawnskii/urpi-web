import { toast } from 'sonner'

import { Switch } from '@/shared/components/ui/switch'

import { useSwitchBusinessModule } from '../api/tenant-mutations'
import { useCurrentTenant } from '../hooks/use-current-tenant'
import { BUSINESS_MODULES } from '../model/business'
import { isOwner } from '../model/tenant'
import { BusinessIcon } from './business-icon'

// Each module as a card with its switch. Only the owner switches them
export function BusinessModuleList() {
  return (
    <ul className="flex flex-col gap-2">
      {BUSINESS_MODULES.map((module) => (
        <ModuleCard key={module.value} module={module} />
      ))}
    </ul>
  )
}

interface ModuleCardProps {
  module: (typeof BUSINESS_MODULES)[number]
}

function ModuleCard({ module }: ModuleCardProps) {
  const tenant = useCurrentTenant()
  const change = useSwitchBusinessModule()
  // While it saves, the switch shows what was asked
  const isOn = change.isPending ? change.variables.enabled : Boolean(tenant?.modules.includes(module.value))

  function handleChange(enabled: boolean) {
    change.mutate({ module: module.value, enabled }, { onError: (error) => toast.error(error.message) })
  }

  return (
    <li className="flex items-center gap-3 rounded-lg border p-3">
      <BusinessIcon kind={module.value} className="shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="text-body font-medium">{module.label}</h3>
        <p className="text-body-sm text-muted-foreground">{module.description}</p>
      </div>
      <Switch
        checked={isOn}
        disabled={!isOwner(tenant) || change.isPending}
        onCheckedChange={handleChange}
        aria-label={module.label}
      />
    </li>
  )
}
