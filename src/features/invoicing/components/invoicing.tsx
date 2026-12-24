import { useQuery } from '@tanstack/react-query'

import { navigate, useAdminLocation } from '@/features/platform'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'

import { invoicingQueries } from '../api/invoicing-queries'
import { CertificateForm } from './certificate-form'
import { InvoiceList } from './invoice-list'
import { ReadinessPanel } from './readiness-panel'
import { SetupForm } from './setup-form'

// The admin app's invoicing page: every invoice, and what they are issued with. The tab is kept in the address
export function Invoicing() {
  const tab = useAdminLocation().searchParams.get('tab') === 'setup' ? 'setup' : 'invoices'

  return (
    <>
      <h1>Invoicing</h1>
      <Tabs value={tab} onValueChange={(value) => navigate(value === 'setup' ? '/invoicing?tab=setup' : '/invoicing')}>
        <TabsList>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="setup">Setup</TabsTrigger>
        </TabsList>
        <TabsContent value="invoices">
          <InvoiceList />
        </TabsContent>
        <TabsContent value="setup">
          <SetupTab />
        </TabsContent>
      </Tabs>
    </>
  )
}

function SetupTab() {
  const { data: setup, error } = useQuery(invoicingQueries.setup())

  if (error) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        {error.message}
      </p>
    )
  }
  if (!setup) return <Skeleton aria-hidden="true" className="h-64 w-full rounded-xl" />

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <ReadinessPanel setup={setup} />
      <CertificateForm setup={setup} />
      <SetupForm setup={setup} />
    </div>
  )
}
