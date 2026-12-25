import { useQuery } from '@tanstack/react-query'
import { SettingsIcon } from 'lucide-react'
import { toast } from 'sonner'

import { can, useCurrentTenant } from '@/features/tenants'
import { Button } from '@/shared/components/ui/button'
import { Label } from '@/shared/components/ui/label'
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from '@/shared/components/ui/popover'
import { Switch } from '@/shared/components/ui/switch'
import { t } from '@/shared/i18n'

import { useChangeDealSettings } from '../api/deal-mutations'
import { dealQueries } from '../api/deal-queries'
import type { DealSettings } from '../model/deal'

const SETTINGS: { key: keyof DealSettings; label: string; hint: string }[] = [
  {
    key: 'win_deals_on_sale',
    label: t('Win a deal when the client buys'),
    hint: t('An order placed or an appointment booked moves the client’s deal to Won. With several open deals, the one named like what they bought; if none fits, you decide.'),
  },
  {
    key: 'agent_manages_leads',
    label: t('Let the assistant keep leads up to date'),
    hint: t('It edits, moves and loses the leads of the chat it is in, and says why in each one’s history. Off: it only opens them, and you do the rest.'),
  },
]

// How the pipeline behaves: every member sees it, whoever manages the business changes it
export function DealSettingsButton() {
  const tenant = useCurrentTenant()
  const { data: settings } = useQuery(dealQueries.settings())
  const change = useChangeDealSettings()
  const canChange = can(tenant, 'MANAGE_BUSINESS')
  // While it saves, the switches show what was asked. A change sends the other setting as the server last said it
  const shown = change.isPending ? change.variables : settings

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" aria-label={t('Deal settings')}>
          <SettingsIcon aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <PopoverHeader>
          <PopoverTitle>{t('Deal settings')}</PopoverTitle>
        </PopoverHeader>
        {SETTINGS.map(({ key, label, hint }) => (
          <div key={key} className="flex items-start gap-3">
            <div className="flex flex-1 flex-col gap-1">
              <Label htmlFor={key}>{label}</Label>
              <p className="text-body-sm text-muted-foreground">{hint}</p>
            </div>
            <Switch
              id={key}
              checked={shown?.[key] ?? true}
              disabled={!settings || !canChange || change.isPending}
              onCheckedChange={(checked) =>
                settings && change.mutate({ ...settings, [key]: checked }, { onError: (error) => toast.error(error.message) })
              }
            />
          </div>
        ))}
        {!canChange && (
          <p className="text-body-sm text-muted-foreground">{t('Only whoever manages the business can change these.')}</p>
        )}
      </PopoverContent>
    </Popover>
  )
}
