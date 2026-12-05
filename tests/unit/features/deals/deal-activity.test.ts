import { describe, expect, it } from 'vitest'

import type { DealActivity } from '@/features/deals/model/deal'
import {
  activityActor,
  activityDetail,
  ASSISTANT_NAME,
  AUTOMATIC_NAME,
  changeLines,
  dealSourceLabel,
  describeActivity,
} from '@/features/deals/model/deal-activity'

function line(kind: DealActivity['kind'], fields: Partial<DealActivity> = {}): DealActivity {
  return {
    id: 'l',
    kind,
    actor: 'MEMBER',
    stage_id: 's',
    from_stage_id: null,
    member_id: null,
    chat_id: null,
    text: null,
    reason: null,
    changes: null,
    created_at: '2026-12-01T12:00:00Z',
    ...fields,
  }
}

describe('describeActivity', () => {
  it('says where a deal was added, and a move as the stage it left to the one it entered', () => {
    expect(describeActivity(line('CREATED'), 'New')).toBe('Added to New')
    expect(describeActivity(line('MOVED', { from_stage_id: 'a' }), 'Quote sent', 'Contacted')).toBe(
      'Contacted → Quote sent',
    )
  })

  it('reads a win by a sale as a move too', () => {
    expect(describeActivity(line('WON_BY_SALE', { text: 'Order placed' }), 'Won', 'Contacted')).toBe('Contacted → Won')
  })

  it('names a stage that is gone', () => {
    expect(describeActivity(line('MOVED'), 'Quote sent')).toBe('a stage → Quote sent')
  })

  it('says an edit was one, and shows a note as it was written', () => {
    expect(describeActivity(line('EDITED', { stage_id: null }), 'a stage')).toBe('Edited')
    expect(describeActivity(line('NOTE', { stage_id: null, text: 'Called her' }), 'a stage')).toBe('Called her')
  })
})

describe('changeLines', () => {
  const edit = (changes: DealActivity['changes']) => line('EDITED', { stage_id: null, changes })
  const ownerName = (id: string) => (id === 'm1' ? 'Ana García' : 'A teammate')

  it('puts each field that changed as before → after, and none as "none"', () => {
    expect(
      changeLines(edit({ title: ['Cake', 'Cake for 50'], value: [null, '99.00 USD'], expected_close_date: ['2026-11-01', null] }), ownerName),
    ).toEqual(['Title: Cake → Cake for 50', 'Value: none → 99.00 USD', expect.stringMatching(/^Closes: .+ → none$/)])
  })

  it('names the owner, not the id', () => {
    expect(changeLines(edit({ owner_member_id: [null, 'm1'] }), ownerName)).toEqual(['Owner: none → Ana García'])
  })

  it('has nothing for a line that changed nothing', () => {
    expect(changeLines(edit(null), ownerName)).toEqual([])
    expect(changeLines(line('MOVED'), ownerName)).toEqual([])
  })
})

describe('activityDetail', () => {
  it('shows a member’s lost reason, the assistant’s summary or how its request changed, and the sale', () => {
    expect(activityDetail(line('MOVED', { text: 'Too expensive' }))).toBe('Why: Too expensive')
    expect(activityDetail(line('MOVED'))).toBeNull()
    expect(activityDetail(line('CREATED', { text: 'Wants 24 cupcakes' }))).toBe('Wants 24 cupcakes')
    expect(activityDetail(line('CREATED'))).toBeNull()
    expect(activityDetail(line('EDITED', { stage_id: null, text: 'Now 36, not 24' }))).toBe('Now 36, not 24')
    expect(activityDetail(line('WON_BY_SALE', { text: 'Order placed' }))).toBe('Order placed')
  })

  it('leaves a note to its own words', () => {
    expect(activityDetail(line('NOTE', { stage_id: null, text: 'Called' }))).toBeNull()
  })
})

describe('activityActor', () => {
  it('names the assistant and the rule, whatever the kind of line', () => {
    expect(activityActor(line('CREATED', { actor: 'AGENT', reason: 'r' }))).toBe(ASSISTANT_NAME)
    expect(activityActor(line('MOVED', { actor: 'AGENT', reason: 'r' }))).toBe(ASSISTANT_NAME)
    expect(activityActor(line('WON_BY_SALE', { actor: 'AUTOMATIC' }))).toBe(AUTOMATIC_NAME)
  })

  it('leaves a member to the members’ list, one who left included', () => {
    expect(activityActor(line('CREATED', { member_id: 'm' }))).toBeNull()
    expect(activityActor(line('MOVED'))).toBeNull()
  })
})

describe('dealSourceLabel', () => {
  it('says where a deal came from, and nothing for one added on the board', () => {
    expect(dealSourceLabel('AGENT')).toBe('Opened by the assistant from a chat')
    expect(dealSourceLabel('CHAT')).toBe('Opened from a chat')
    expect(dealSourceLabel('MANUAL')).toBeNull()
  })
})
