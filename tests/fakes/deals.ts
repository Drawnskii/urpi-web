import type { Deal, Stage } from '@/features/deals/model/deal'

export function stage(id: string, kind: Stage['kind'] = 'OPEN', deal_count = 0): Stage {
  return { id, name: id.toUpperCase(), kind, deal_count, totals: [] }
}

export function deal(id: string, stage_id: string, fields: Partial<Deal> = {}): Deal {
  return {
    id,
    client_id: `client-${id}`,
    client_name: 'Ana López',
    client_phone_number: '+593978944392',
    stage_id,
    title: `Deal ${id}`,
    value: null,
    currency: null,
    owner_member_id: null,
    expected_close_date: null,
    status: 'OPEN',
    lost_reason: null,
    source: 'MANUAL',
    source_chat_id: null,
    created_at: '2026-12-01T12:00:00Z',
    updated_at: '2026-12-01T12:00:00Z',
    ...fields,
  }
}
