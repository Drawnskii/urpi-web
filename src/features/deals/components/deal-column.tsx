import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { ChevronDownIcon, ChevronRightIcon } from 'lucide-react'
import { useMemo, useState } from 'react'

import { chatQueries } from '@/features/chats'
import { Button } from '@/shared/components/ui/button'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

import { dealQueries } from '../api/deal-queries'
import { useMembers } from '../hooks/use-members'
import { formatTotals, isFinished, type Deal, type Stage } from '../model/deal'
import { hasFilters, type DealFilters } from '../model/deal-filters'
import { DealCard } from './deal-card'
import { SortableDealCard } from './sortable-deal-card'

// The backend answers for at most this many clients at once
const CHATS_LIMIT = 100

interface DealColumnProps {
  stage: Stage
  stages: Stage[]
  filters: DealFilters
  isDraggable: boolean // false on a phone: each card has a stage select instead
  onOpen: (deal: Deal) => void
  onMove: (deal: Deal, stage: Stage) => void
}

// One stage: its name, how many deals it holds and what they're worth, then its cards. Won and Lost start
// collapsed and load nothing until opened
export function DealColumn({ stage, stages, filters, isDraggable, onOpen, onMove }: DealColumnProps) {
  const [isExpanded, setIsExpanded] = useState(!isFinished(stage.kind))
  const column = useInfiniteQuery({ ...dealQueries.column(stage.id, filters), enabled: isExpanded })
  const deals = useMemo(() => column.data?.pages.flat() ?? [], [column.data])
  const clientIds = useMemo(
    () => [...new Set(deals.map((deal) => deal.client_id))].slice(0, CHATS_LIMIT).sort(),
    [deals],
  )
  // Not suspense: the cards show at once, and their last message and chat link when those arrive
  const { data: chats } = useQuery(chatQueries.newestOfClients(clientIds))
  const { shortName } = useMembers()
  const { setNodeRef, isOver } = useDroppable({ id: stage.id, disabled: !isDraggable })
  const total = formatTotals(stage.totals)
  const headingId = `deal-column-${stage.id}`

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      className={cn(
        'flex shrink-0 flex-col gap-2 rounded-xl bg-muted/50 p-2 transition-colors',
        'max-md:w-[85vw] max-md:snap-center md:w-72',
        isOver && 'bg-accent ring-2 ring-ring',
      )}
    >
      <header className="flex items-center gap-1 px-1">
        {isFinished(stage.kind) ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded((open) => !open)}
            className="min-w-0 flex-1 justify-start px-1"
          >
            {isExpanded ? <ChevronDownIcon aria-hidden="true" /> : <ChevronRightIcon aria-hidden="true" />}
            <h2 id={headingId} className="truncate text-body font-medium">
              {stage.name}
            </h2>
          </Button>
        ) : (
          <h2 id={headingId} className="min-w-0 flex-1 truncate px-1 text-body font-medium">
            {stage.name}
          </h2>
        )}
        <span className="text-body-sm text-muted-foreground">
          {stage.deal_count}
          <span className="sr-only">{' '}{t('deals')}</span>
        </span>
      </header>
      {total && <p className="px-2 text-body-sm text-muted-foreground">{total}</p>}
      {isExpanded && (
        <>
          {column.isPending && (
            <div className="flex flex-col gap-2" aria-hidden="true">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          )}
          {column.isError && (
            <p role="alert" className="px-2 text-body-sm text-destructive">
              {column.error.message}
            </p>
          )}
          {column.isSuccess && deals.length === 0 && (
            <p className="px-2 py-4 text-center text-body-sm text-muted-foreground">
              {hasFilters(filters) ? t('No deals here match.') : t('No deals here yet.')}
            </p>
          )}
          <SortableContext
            items={deals.map((deal) => deal.id)}
            strategy={verticalListSortingStrategy}
            disabled={!isDraggable}
          >
            <ul className="flex flex-col gap-2">
              {deals.map((deal) =>
                isDraggable ? (
                  <SortableDealCard
                    key={deal.id}
                    deal={deal}
                    ownerName={shortName(deal.owner_member_id)}
                    chat={chats?.get(deal.client_id)}
                    onOpen={onOpen}
                  />
                ) : (
                  <li key={deal.id}>
                    <DealCard
                      deal={deal}
                      ownerName={shortName(deal.owner_member_id)}
                      chat={chats?.get(deal.client_id)}
                      stages={stages}
                      onOpen={onOpen}
                      onMove={(target) => onMove(deal, target)}
                    />
                  </li>
                ),
              )}
            </ul>
          </SortableContext>
          {column.hasNextPage && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={column.isFetchingNextPage}
              onClick={() => void column.fetchNextPage()}
            >
              {column.isFetchingNextPage ? t('Loading…') : t('Load more')}
            </Button>
          )}
        </>
      )}
    </section>
  )
}
