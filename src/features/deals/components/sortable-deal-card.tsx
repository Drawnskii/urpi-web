import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVerticalIcon } from 'lucide-react'

import { t } from '@/shared/i18n'

import { dealClientLabel } from '../model/deal'
import { DealCard } from './deal-card'

type DealCardProps = Parameters<typeof DealCard>[0]

// A card a member drags by its grip, with the mouse, a finger or the keyboard (Space to lift, arrows, Space to drop)
export function SortableDealCard(props: Omit<DealCardProps, 'handle' | 'className'>) {
  const { deal } = props
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: deal.id,
  })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? 'opacity-40' : undefined}
    >
      <DealCard
        {...props}
        handle={
          <button
            type="button"
            ref={setActivatorNodeRef}
            aria-label={t('Move {title}, a deal with {dealClientLabel}', { title: deal.title, dealClientLabel: dealClientLabel(deal) })}
            className="mt-0.5 -ml-1 shrink-0 cursor-grab touch-none rounded-sm p-0.5 text-muted-foreground outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <GripVerticalIcon aria-hidden="true" className="size-4" />
          </button>
        }
      />
    </li>
  )
}
