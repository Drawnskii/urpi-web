import { useQuery } from '@tanstack/react-query'
import { WalletIcon } from 'lucide-react'
import { useState } from 'react'

import {
  DECIDED,
  PaymentDrawer,
  PaymentMethodsDialog,
  PaymentsList,
  paymentsQueries,
  TO_CONFIRM,
  WAITING,
  type Payment,
} from '@/features/payments'
import { can, useCurrentTenant } from '@/features/tenants'
import { Button } from '@/shared/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import { t } from '@/shared/i18n'

const TABS = {
  confirm: { label: t('To confirm'), statuses: TO_CONFIRM, empty: t('No receipt waits for you.') },
  waiting: { label: t('Waiting for the receipt'), statuses: WAITING, empty: t('Nobody owes anything right now.') },
  done: { label: t('Decided'), statuses: DECIDED, empty: t('No payment decided yet.') },
} as const

type Tab = keyof typeof TABS

// The business's payments: the receipts a member has to confirm first (oldest first), then who was asked and has not
// answered, then what was decided. Every member confirms and rejects; who manages the business sets how it is paid
export function PaymentsPage() {
  const [tab, setTab] = useState<Tab>('confirm')
  const [openId, setOpenId] = useState<string>()
  const [settingUp, setSettingUp] = useState(false)
  const canManage = can(useCurrentTenant(), 'MANAGE_BUSINESS')
  const { data: payments, isPending, isError } = useQuery(paymentsQueries.list({ statuses: [...TABS[tab].statuses] }))
  // The payment as the last read has it: it leaves the list once decided, and the drawer closes with it
  const open: Payment | undefined = payments?.find((payment) => payment.id === openId)

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 md:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2">{t('Payments')}</h1>
        <Button type="button" variant="outline" onClick={() => setSettingUp(true)}>
          <WalletIcon />{' '}{t('How you get paid')}
        </Button>
      </header>
      <p className="text-body-sm text-muted-foreground">
        {t('Clients pay you directly and send the receipt in the chat. Urpi reads it, but only you confirm that the money is there: then the order goes on or the seat is taken.')}
      </p>
      <Tabs value={tab} onValueChange={(value) => setTab(value as Tab)}>
        <TabsList>
          {Object.entries(TABS).map(([key, { label }]) => (
            <TabsTrigger key={key} value={key}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {isPending && <p className="text-body-sm text-muted-foreground">{t('Loading…')}</p>}
      {isError && (
        <p role="alert" className="text-body-sm text-destructive">
          {t('The payments could not be loaded.')}
        </p>
      )}
      {payments && <PaymentsList payments={payments} emptyText={TABS[tab].empty} onOpen={(p) => setOpenId(p.id)} />}
      {open && <PaymentDrawer payment={open} onClose={() => setOpenId(undefined)} />}
      {settingUp && <PaymentMethodsDialog canManage={canManage} onClose={() => setSettingUp(false)} />}
    </div>
  )
}
