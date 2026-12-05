import { describe, expect, it } from 'vitest'

import {
  COLUMN_PAGE_SIZE,
  describeDrop,
  describePosition,
  dropNeighbours,
  hasMoreCards,
  inStage,
  insertDeal,
  movedCounts,
  planDrop,
  removeDeal,
  resolveDrop,
} from '@/features/deals/model/board'

import { deal, stage } from '@tests/fakes/deals'

const a = deal('a', 'new')
const b = deal('b', 'new')
const c = deal('c', 'new')
const x = deal('x', 'contacted')
const y = deal('y', 'contacted')
const columns = { new: [a, b, c], contacted: [x, y], won: [] }

describe('resolveDrop', () => {
  it('drops above or below the card it is over, among the stage’s other cards', () => {
    expect(resolveDrop(columns, 'a', 'y', false)).toEqual({ stageId: 'contacted', index: 1 })
    expect(resolveDrop(columns, 'a', 'y', true)).toEqual({ stageId: 'contacted', index: 2 })
    expect(resolveDrop(columns, 'a', 'x', false)).toEqual({ stageId: 'contacted', index: 0 })
  })

  it('counts the stage without the card being dragged', () => {
    // a over c, below: after c, the last of b and c
    expect(resolveDrop(columns, 'a', 'c', true)).toEqual({ stageId: 'new', index: 2 })
    expect(resolveDrop(columns, 'c', 'a', false)).toEqual({ stageId: 'new', index: 0 })
  })

  it('inside one column goes where the list put it: the other card’s own index, whatever half it is over', () => {
    expect(resolveDrop(columns, 'a', 'b', false, 1)).toEqual({ stageId: 'new', index: 1 })
    expect(resolveDrop(columns, 'a', 'c', false, 2)).toEqual({ stageId: 'new', index: 2 })
    expect(resolveDrop(columns, 'c', 'a', true, 0)).toEqual({ stageId: 'new', index: 0 })
  })

  it('across columns ignores that index: the half of the other card it is over decides', () => {
    expect(resolveDrop(columns, 'a', 'y', true, 1)).toEqual({ stageId: 'contacted', index: 2 })
    expect(resolveDrop(columns, 'a', 'y', false, 1)).toEqual({ stageId: 'contacted', index: 1 })
  })

  it('drops on a column at its bottom, an empty one included', () => {
    expect(resolveDrop(columns, 'a', 'contacted', false)).toEqual({ stageId: 'contacted', index: 2 })
    expect(resolveDrop(columns, 'a', 'won', false)).toEqual({ stageId: 'won', index: 0 })
    expect(resolveDrop(columns, 'a', 'new', false)).toEqual({ stageId: 'new', index: 2 })
  })

  it('does nothing for a card dropped on itself or on something unknown', () => {
    expect(resolveDrop(columns, 'a', 'a', true)).toBeNull()
    expect(resolveDrop(columns, 'a', 'nowhere', true)).toBeNull()
  })
})

describe('dropNeighbours', () => {
  const others = [a, b, c]

  it('names the cards above and below the place', () => {
    expect(dropNeighbours(others, 1, false)).toEqual({ previous_deal_id: 'a', next_deal_id: 'b' })
    expect(dropNeighbours(others, 0, false)).toEqual({ previous_deal_id: undefined, next_deal_id: 'a' })
  })

  it('names only the last card at the bottom of a column that is all loaded', () => {
    expect(dropNeighbours(others, 3, false)).toEqual({ previous_deal_id: 'c', next_deal_id: undefined })
  })

  it('names neither at the bottom of a column with more cards than are loaded: the backend puts it at the very bottom', () => {
    expect(dropNeighbours(others, 3, true)).toEqual({})
  })

  it('still names the next card above the loaded bottom when there are more', () => {
    expect(dropNeighbours(others, 1, true)).toEqual({ previous_deal_id: 'a', next_deal_id: 'b' })
  })

  it('an empty column has no neighbours', () => {
    expect(dropNeighbours([], 0, false)).toEqual({ previous_deal_id: undefined, next_deal_id: undefined })
  })
})

describe('pages of cards', () => {
  it('removes a card from whichever page holds it', () => {
    expect(removeDeal([[a, b], [c]], 'c')).toEqual([[a, b], []])
    expect(removeDeal([[a, b], [c]], 'zzz')).toEqual([[a, b], [c]])
  })

  it('inserts a card at an index of the pages as one list', () => {
    expect(insertDeal([[a, b], [c]], x, 0)).toEqual([[x, a, b], [c]])
    expect(insertDeal([[a, b], [c]], x, 2)).toEqual([[a, b, x], [c]])
    expect(insertDeal([[a, b], [c]], x, 3)).toEqual([[a, b], [c, x]])
  })

  it('appends past the end, and fills an empty column', () => {
    expect(insertDeal([[a, b]], x, 99)).toEqual([[a, b, x]])
    expect(insertDeal([[]], x, 0)).toEqual([[x]])
  })

  it('knows a column has more when its last page came full', () => {
    const full = Array.from({ length: COLUMN_PAGE_SIZE }, (_, index) => deal(`d${index}`, 'new'))

    expect(hasMoreCards([full])).toBe(true)
    expect(hasMoreCards([full, [a]])).toBe(false)
    expect(hasMoreCards([])).toBe(false)
  })
})

describe('a move on screen', () => {
  it('puts the deal in its new stage, with the status of that stage and no reason yet', () => {
    const lost = inStage(deal('a', 'new', { lost_reason: 'old' }), stage('lost', 'LOST'))

    expect(lost).toMatchObject({ stage_id: 'lost', status: 'LOST', lost_reason: null })
  })

  it('moves one count from a stage to another', () => {
    const stages = [stage('new', 'OPEN', 3), stage('contacted', 'OPEN', 1), stage('won', 'WON', 0)]

    expect(movedCounts(stages, 'new', 'won').map((s) => s.deal_count)).toEqual([2, 1, 1])
    expect(movedCounts(stages, 'new', 'new')).toBe(stages)
    expect(movedCounts([stage('new', 'OPEN', 0)], 'new', 'x')[0].deal_count).toBe(0)
  })
})

describe('what a screen reader hears', () => {
  const stages = [stage('new'), stage('contacted')]

  it('says where a card is', () => {
    expect(describePosition(columns, stages, 'b')).toBe('position 2 of 3 in NEW')
    expect(describePosition(columns, stages, 'nobody')).toBeNull()
  })

  it('says where it would land, counting the stage without it', () => {
    expect(describeDrop(columns, stages, { stageId: 'contacted', index: 1 }, 'a')).toBe('position 2 of 3 in CONTACTED')
    expect(describeDrop(columns, stages, { stageId: 'new', index: 2 }, 'a')).toBe('position 3 of 3 in NEW')
    expect(describeDrop(columns, stages, null, 'a')).toBeNull()
  })
})

describe('planDrop', () => {
  const stages = [stage('new'), stage('contacted'), stage('won', 'WON')]
  const never = () => false

  it('plans a drop between two cards of another stage', () => {
    expect(planDrop(columns, stages, 'a', { stageId: 'contacted', index: 1 }, never)).toEqual({
      deal: a,
      stage: stages[1],
      index: 1,
      previous_deal_id: 'x',
      next_deal_id: 'y',
    })
  })

  it('plans a drop at the loaded bottom of a stage with more cards as the stage’s very bottom', () => {
    const plan = planDrop(columns, stages, 'a', { stageId: 'contacted', index: 2 }, (stageId) => stageId === 'contacted')

    expect(plan).toEqual({ deal: a, stage: stages[1], index: 2 })
  })

  it('plans nothing for a card dropped where it was, or for what is not there', () => {
    expect(planDrop(columns, stages, 'b', { stageId: 'new', index: 1 }, never)).toBeNull()
    expect(planDrop(columns, stages, 'a', null, never)).toBeNull()
    expect(planDrop(columns, stages, 'nobody', { stageId: 'new', index: 0 }, never)).toBeNull()
    expect(planDrop(columns, stages, 'a', { stageId: 'elsewhere', index: 0 }, never)).toBeNull()
  })

  it('plans a move inside a column when the place changes', () => {
    expect(planDrop(columns, stages, 'a', { stageId: 'new', index: 2 }, never)).toMatchObject({
      stage: stages[0],
      previous_deal_id: 'c',
      next_deal_id: undefined,
    })
  })
})
