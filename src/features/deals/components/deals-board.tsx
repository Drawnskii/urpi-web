import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useQueryClient, useSuspenseQuery, type InfiniteData } from '@tanstack/react-query'
import { useState } from 'react'

import { useIsMobile, useWriteLock } from '@/shared/hooks'
import { t } from '@/shared/i18n'

import { dealKeys, dealQueries } from '../api/deal-queries'
import { useDealMove } from '../hooks/use-deal-move'
import { useMembers } from '../hooks/use-members'
import { describeDrop, describePosition, hasMoreCards, planDrop, resolveDrop, type Columns } from '../model/board'
import type { Deal, Stage } from '../model/deal'
import type { DealFilters } from '../model/deal-filters'
import { DealCard } from './deal-card'
import { DealColumn } from './deal-column'

interface DealsBoardProps {
  filters: DealFilters
  onOpen: (deal: Deal) => void
}

// The pipeline as columns of cards. Drag a card by its grip (mouse, finger, or the keyboard: Space, arrows, Space) to
// move it; on a phone each card has a stage select instead. A move shows at once and is put back if refused
export function DealsBoard({ filters, onOpen }: DealsBoardProps) {
  const { data: stages } = useSuspenseQuery(dealQueries.pipeline(filters))
  const queryClient = useQueryClient()
  const isMobile = useIsMobile()
  const { request, lostDialog } = useDealMove()
  const { shortName } = useMembers()
  const [dragged, setDragged] = useState<Deal | null>(null)
  const lock = useWriteLock()
  const pointer = useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  const keyboard = useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  const sensors = useSensors(...(lock === null ? [pointer, keyboard] : [])) // none: nothing is dragged

  // What each column has loaded, as the cache holds it now: its pages, and its cards in order
  function loaded() {
    const pages: Record<string, Deal[][]> = {}
    const columns: Columns = {}
    for (const stage of stages) {
      const column = queryClient.getQueryData<InfiniteData<Deal[], number>>(dealKeys.column(stage.id, filters))
      pages[stage.id] = column?.pages ?? []
      columns[stage.id] = pages[stage.id].flat()
    }
    return { pages, columns }
  }

  function dropOf({ active, over }: Pick<DragEndEvent, 'active' | 'over'>) {
    if (!over) return null
    const translated = active.rect.current.translated
    const isBelow = translated ? translated.top > over.rect.top + over.rect.height / 2 : false
    const overIndex = (over.data.current as { sortable?: { index: number } } | undefined)?.sortable?.index
    return resolveDrop(loaded().columns, String(active.id), String(over.id), isBelow, overIndex)
  }

  function handleDragStart({ active }: DragStartEvent) {
    setDragged(Object.values(loaded().columns).flat().find((deal) => deal.id === active.id) ?? null)
  }

  function handleDragEnd(event: DragEndEvent) {
    setDragged(null)
    const { pages, columns } = loaded()
    const plan = planDrop(columns, stages, String(event.active.id), dropOf(event), (stageId) =>
      hasMoreCards(pages[stageId]),
    )
    if (plan) request(plan)
  }

  const announcements: Announcements = {
    onDragStart: ({ active }) => {
      const where = describePosition(loaded().columns, stages, String(active.id))
      const title = dragged?.title ?? t('a deal')
      return where ? t('Picked up {title}, {where}.', { title, where }) : t('Picked up {title}.', { title })
    },
    onDragOver: (event: DragOverEvent) => {
      const where = describeDrop(loaded().columns, stages, dropOf(event), String(event.active.id))
      return where ? t('Over {where}.', { where }) : undefined
    },
    onDragEnd: (event) => {
      const where = describeDrop(loaded().columns, stages, dropOf(event), String(event.active.id))
      return where ? t('Dropped at {where}.', { where }) : t('Dropped where it was.')
    },
    onDragCancel: () => t('Moving cancelled. The deal stays where it was.'),
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      accessibility={{ announcements }}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDragged(null)}
    >
      <div className="flex min-h-0 flex-1 items-start gap-3 overflow-x-auto pb-2 max-md:snap-x max-md:snap-mandatory">
        {stages.map((stage) => (
          <DealColumn
            key={stage.id}
            stage={stage}
            stages={stages}
            filters={filters}
            isDraggable={!isMobile}
            onOpen={onOpen}
            onMove={(deal: Deal, target: Stage) => request({ deal, stage: target, index: null })}
          />
        ))}
      </div>
      <DragOverlay>
        {dragged && (
          <DealCard
            deal={dragged}
            ownerName={shortName(dragged.owner_member_id)}
            chat={undefined}
            onOpen={onOpen}
            className="shadow-lg ring-2 ring-ring"
          />
        )}
      </DragOverlay>
      {lostDialog}
    </DndContext>
  )
}
