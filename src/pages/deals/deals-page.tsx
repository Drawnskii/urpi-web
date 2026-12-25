import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { useState } from 'react'

import {
  AddDealDialog,
  DealDrawer,
  DealSettingsButton,
  DealsBoard,
  DealsFilters,
  DealsTableView,
  dealQueries,
  filtersOf,
  type Deal,
  type DealFilters,
  type DealsSearch,
  type DealsView,
} from '@/features/deals'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import { t } from '@/shared/i18n'

const route = getRouteApi('/_app/deals')

export function DealsPage() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const filters = filtersOf(search)
  const { data: stages } = useSuspenseQuery(dealQueries.pipeline(filters))
  // The deal in the drawer: what the backend last answered for it, which the board's cards don't follow
  const [openDeal, setOpenDeal] = useState<Deal | null>(null)

  function handleSearchChange(next: Partial<DealsSearch>) {
    void navigate({ search: (previous) => ({ ...previous, ...next }), replace: true })
  }

  // A new filter starts the table's pages over
  function handleFiltersChange(next: DealFilters) {
    handleSearchChange({ ...filtersOf({}), ...next, page: 1 })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 md:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2">{t('Deals')}</h1>
        <div className="flex flex-wrap items-center gap-3">
          <Tabs value={search.view} onValueChange={(view) => handleSearchChange({ view: view as DealsView, page: 1 })}>
            <TabsList aria-label={t('How to see the deals')}>
              <TabsTrigger value="board">{t('Board')}</TabsTrigger>
              <TabsTrigger value="table">{t('Table')}</TabsTrigger>
            </TabsList>
          </Tabs>
          <DealSettingsButton />
          <AddDealDialog stages={stages} />
        </div>
      </header>
      <DealsFilters filters={filters} onChange={handleFiltersChange} />
      {search.view === 'board' ? (
        <DealsBoard filters={filters} onOpen={setOpenDeal} />
      ) : (
        <DealsTableView search={search} onSearchChange={handleSearchChange} onOpen={setOpenDeal} />
      )}
      {openDeal && (
        <DealDrawer deal={openDeal} stages={stages} onChange={setOpenDeal} onClose={() => setOpenDeal(null)} />
      )}
    </div>
  )
}
