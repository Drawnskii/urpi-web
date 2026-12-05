import { useQuery } from '@tanstack/react-query'
import { SettingsIcon } from 'lucide-react'
import { toast } from 'sonner'

import { can, useCurrentTenant } from '@/features/tenants'
import { Button } from '@/shared/components/ui/button'
import { Label } from '@/shared/components/ui/label'
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from '@/shared/components/ui/popover'
import { Switch } from '@/shared/components/ui/switch'

import { useChangeDealSettings } from '../api/deal-mutations'
import { dealQueries } from '../api/deal-queries'

// How the pipeline behaves: every member sees it, whoever manages the business changes it
export function DealSettingsButton() {
  const tenant = useCurrentTenant()
  const { data: settings } = useQuery(dealQueries.settings())
  const change = useChangeDealSettings()
  // While it saves, the switch shows what was asked
  const isOn = change.isPending ? change.variables.win_deals_on_sale : (settings?.win_deals_on_sale ?? true)
  const canChange = can(tenant, 'MANAGE_BUSINESS')

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Deal settings">
          <SettingsIcon aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <PopoverHeader>
          <PopoverTitle>Deal settings</PopoverTitle>
        </PopoverHeader>
        <div className="flex items-start gap-3">
          <div className="flex flex-1 flex-col gap-1">
            <Label htmlFor="win-deals-on-sale">Win a deal when the client buys</Label>
            <p className="text-body-sm text-muted-foreground">
              An order placed or an appointment booked moves the client’s deal to Won. With several open deals, the one
              named like what they bought; if none fits, you decide.
              {!canChange && ' Only whoever manages the business can change this.'}
            </p>
          </div>
          <Switch
            id="win-deals-on-sale"
            checked={isOn}
            disabled={!settings || !canChange || change.isPending}
            onCheckedChange={(win_deals_on_sale) =>
              change.mutate({ win_deals_on_sale }, { onError: (error) => toast.error(error.message) })
            }
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}
