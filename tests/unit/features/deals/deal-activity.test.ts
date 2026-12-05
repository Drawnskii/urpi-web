import { describe, expect, it } from 'vitest'

import type { DealActivity } from '@/features/deals/model/deal'
import {
  activityActor,
  activityDetail,
  ASSISTANT_NAME,
  AUTOMATIC_NAME,
  dealSourceLabel,
  describeActivity,
} from '@/features/deals/model/deal-activity'

function line(kind: DealActivity['kind'], fields: Partial<DealActivity> = {}): DealActivity {
  return { id: 'l', kind, stage_id: 's', member_id: null, text: null, created_at: '2026-12-01T12:00:00Z', ...fields }
}

describe('describeActivity', () => {
  it('names the stage a line went into', () => {
    expect(describeActivity(line('CREATED'), 'New')).toBe('Added to New')
    expect(describeActivity(line('MOVED'), 'Quote sent')).toBe('Moved to Quote sent')
  })

  it('says which sale won a deal by itself', () => {
    expect(describeActivity(line('WON_BY_SALE', { text: 'Order placed' }), 'Won')).toBe('Won: Order placed')
    expect(describeActivity(line('WON_BY_SALE'), 'Won')).toBe('Won: a sale')
  })

  it('gives a note’s text', () => {
    expect(describeActivity(line('NOTE', { stage_id: null, text: 'Called her' }), 'a stage')).toBe('Called her')
  })
})

describe('activityDetail', () => {
  it('gives why a deal was lost and the assistant’s summary, and nothing else', () => {
    expect(activityDetail(line('MOVED', { text: 'Too expensive' }))).toBe('Why: Too expensive')
    expect(activityDetail(line('MOVED'))).toBeNull()
    expect(activityDetail(line('CREATED', { text: 'Wants 24 cupcakes' }))).toBe('Wants 24 cupcakes')
    expect(activityDetail(line('CREATED'))).toBeNull()
    expect(activityDetail(line('WON_BY_SALE', { text: 'Order placed' }))).toBeNull()
    expect(activityDetail(line('NOTE', { stage_id: null, text: 'Called' }))).toBeNull()
  })
})

describe('activityActor', () => {
  it('is the assistant for the line that opened its deal, and automatic for a sale', () => {
    expect(activityActor(line('CREATED'), 'AGENT')).toBe(ASSISTANT_NAME)
    expect(activityActor(line('WON_BY_SALE'), 'MANUAL')).toBe(AUTOMATIC_NAME)
  })

  it('leaves a member’s lines to the members’ list, even a member who left', () => {
    expect(activityActor(line('CREATED', { member_id: 'm' }), 'MANUAL')).toBeNull()
    expect(activityActor(line('CREATED'), 'CHAT')).toBeNull()
    expect(activityActor(line('MOVED'), 'AGENT')).toBeNull()
    expect(activityActor(line('NOTE', { stage_id: null, text: 'x' }), 'AGENT')).toBeNull()
  })
})

describe('dealSourceLabel', () => {
  it('says where a deal came from, and nothing for one added on the board', () => {
    expect(dealSourceLabel('AGENT')).toBe('Opened by the assistant from a chat')
    expect(dealSourceLabel('CHAT')).toBe('Opened from a chat')
    expect(dealSourceLabel('MANUAL')).toBeNull()
  })
})
