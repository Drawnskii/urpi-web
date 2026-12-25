import { t } from '@/shared/i18n'

import type { Deal, DealMove, MoveDealInput, Stage } from './deal'

// What the board does with a card, as pure functions on the cached pages: the server makes every position, so a
// move is never worked out from `position`: the board only says between which two cards a card lands

export type Columns = Record<string, Deal[]> // a stage's loaded cards, in order, by stage id

// A column loads this many cards at a time (the backend's largest page is 100)
export const COLUMN_PAGE_SIZE = 50

// Whether a column has cards past the pages loaded: its last page came full
export function hasMoreCards(pages: Deal[][]) {
  return (pages.at(-1)?.length ?? 0) >= COLUMN_PAGE_SIZE
}

interface Drop {
  stageId: string
  index: number // among the stage's other cards (the dragged one not counted)
}

// Where a card dropped on another card, or on a column, lands. null: it didn't move (dropped on itself).
// overIndex: the other card's index in its list as the sortable keeps it, with the dragged card still in it. Inside
// one column that is where the card goes (the list moves it there); across columns the card goes above or below
// the other one, by which half of it the dragged card is over
export function resolveDrop(
  columns: Columns,
  activeId: string,
  overId: string,
  isBelow: boolean,
  overIndex?: number,
): Drop | null {
  if (activeId === overId) return null
  const activeStageId = Object.keys(columns).find((stageId) => columns[stageId].some((deal) => deal.id === activeId))
  const others: Columns = Object.fromEntries(
    Object.entries(columns).map(([stageId, deals]) => [stageId, deals.filter((deal) => deal.id !== activeId)]),
  )
  if (overId in others) return { stageId: overId, index: others[overId].length } // a column: its bottom
  for (const [stageId, deals] of Object.entries(others)) {
    const index = deals.findIndex((deal) => deal.id === overId)
    if (index < 0) continue
    if (stageId === activeStageId && overIndex !== undefined) return { stageId, index: overIndex }
    return { stageId, index: index + (isBelow ? 1 : 0) }
  }
  return null
}

// What moving the dragged card to a drop asks of the backend. null: it is where it already was.
// hasMore: whether a stage has cards past the ones loaded
export function planDrop(
  columns: Columns,
  stages: Stage[],
  activeId: string,
  drop: Drop | null,
  hasMore: (stageId: string) => boolean,
): DealMove | null {
  const stage = stages.find((candidate) => candidate.id === drop?.stageId)
  const deal = Object.values(columns).flat().find((card) => card.id === activeId)
  if (!drop || !stage || !deal) return null
  const inStageNow = columns[stage.id].findIndex((card) => card.id === deal.id)
  if (stage.id === deal.stage_id && inStageNow === drop.index) return null
  const others = columns[stage.id].filter((card) => card.id !== deal.id)
  return { deal, stage, index: drop.index, ...dropNeighbours(others, drop.index, hasMore(stage.id)) }
}

// The cards a card at that index lands between: the ones above and below it in what's loaded. At the bottom of a
// column with more cards than are loaded it says neither, which the backend takes as the stage's very bottom
export function dropNeighbours(
  others: Deal[],
  index: number,
  hasMore: boolean,
): Pick<MoveDealInput, 'previous_deal_id' | 'next_deal_id'> {
  const previous = others[index - 1]
  const next = others[index]
  if (!next && hasMore) return {}
  return { previous_deal_id: previous?.id, next_deal_id: next?.id }
}

// Pages are what the cache holds: a column loads 50 cards at a time
export function removeDeal(pages: Deal[][], dealId: string): Deal[][] {
  return pages.map((page) => page.filter((deal) => deal.id !== dealId))
}

// The card at that index of the pages as one list; past the end, the end
export function insertDeal(pages: Deal[][], deal: Deal, index: number): Deal[][] {
  let remaining = index
  const target = pages.findIndex((page) => {
    if (remaining <= page.length) return true
    remaining -= page.length
    return false
  })
  const at = target === -1 ? pages.length - 1 : target
  return pages.map((page, pageIndex) =>
    pageIndex === at ? [...page.slice(0, remaining), deal, ...page.slice(remaining)] : page,
  )
}

// The deal as it is in its new stage. A lost deal's reason comes with the backend's answer
export function inStage(deal: Deal, stage: Stage): Deal {
  return { ...deal, stage_id: stage.id, status: stage.kind, lost_reason: null }
}

// The stages' counts after a deal leaves one and enters another
export function movedCounts(stages: Stage[], fromStageId: string, toStageId: string): Stage[] {
  if (fromStageId === toStageId) return stages
  return stages.map((stage) => {
    if (stage.id === fromStageId) return { ...stage, deal_count: Math.max(0, stage.deal_count - 1) }
    if (stage.id === toStageId) return { ...stage, deal_count: stage.deal_count + 1 }
    return stage
  })
}

// What a screen reader hears while a card is dragged: where it is, then where it would land
export function describePosition(columns: Columns, stages: Stage[], dealId: string) {
  for (const stage of stages) {
    const deals = columns[stage.id] ?? []
    const index = deals.findIndex((deal) => deal.id === dealId)
    if (index >= 0) return t('position {position} of {count} in {stage}', { position: index + 1, count: deals.length, stage: stage.name })
  }
  return null
}

export function describeDrop(columns: Columns, stages: Stage[], drop: Drop | null, activeId: string) {
  const stage = stages.find((candidate) => candidate.id === drop?.stageId)
  if (!drop || !stage) return null
  const others = (columns[stage.id] ?? []).filter((deal) => deal.id !== activeId).length
  return t('position {position} of {count} in {stage}', { position: drop.index + 1, count: others + 1, stage: stage.name })
}
