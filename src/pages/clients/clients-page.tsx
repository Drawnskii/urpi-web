import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { chatQueries } from '@/features/chats'
import {
  AddClientDialog,
  CLIENTS_PAGE_SIZE,
  ClientsFilters,
  ClientsTable,
  clientQueries,
  type ClientFilters,
  type ClientsSearch,
} from '@/features/clients'
import { dealQueries } from '@/features/deals'
import { useCurrentTenant } from '@/features/tenants'
import { t } from '@/shared/i18n'

const route = getRouteApi('/_app/clients/')

export function ClientsPage() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const { data: found, isFetching } = useSuspenseQuery(clientQueries.list(search))
  // The list asks for one more than a page, to know whether there's a next one
  const clients = found.slice(0, CLIENTS_PAGE_SIZE)
  const clientIds = clients.map((client) => client.id)
  // What the chats and the deals know of these clients: they arrive after the page and fill its columns
  const { data: chats } = useQuery(chatQueries.newestOfClients(clientIds))
  const hasCrm = useCurrentTenant()?.modules.includes('CRM')
  const { data: openDeals } = useQuery(dealQueries.openCounts(hasCrm ? clientIds : []))

  function handleSearchChange(next: Partial<ClientsSearch>) {
    void navigate({ search: (previous) => ({ ...previous, ...next }), replace: true })
  }

  // A new filter starts the pages over
  function handleFiltersChange(next: ClientFilters) {
    handleSearchChange({ q: undefined, tag: undefined, ...next, page: 1 })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 md:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2">{t('Clients')}</h1>
        <AddClientDialog
          onAdded={(client) => void navigate({ to: '/clients/$clientId', params: { clientId: client.id } })}
        />
      </header>
      <ClientsFilters filters={search} onChange={handleFiltersChange} />
      <ClientsTable
        clients={clients}
        lastContactAt={(clientId) => chats?.get(clientId)?.last_message?.created_at}
        openDeals={hasCrm ? (clientId) => (openDeals ? (openDeals[clientId] ?? 0) : undefined) : undefined}
        page={search.page}
        hasNext={found.length > CLIENTS_PAGE_SIZE}
        isFetching={isFetching}
        onPageChange={(page) => handleSearchChange({ page })}
      />
    </div>
  )
}
