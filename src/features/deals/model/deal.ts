import { t } from '@/shared/i18n'
import { formatMoney } from '@/shared/lib'

// Mirrors app/modules/crm/api/schemas.py. Money is a decimal string on the wire ("120.50"): never a float

type StageKind = 'OPEN' | 'WON' | 'LOST'
type DealStatus = 'OPEN' | 'WON' | 'LOST'
type DealActivityKind = 'CREATED' | 'MOVED' | 'EDITED' | 'NOTE' | 'WON_BY_SALE'
type DealActivityActor = 'MEMBER' | 'AGENT' | 'AUTOMATIC'
// Who opened a deal: a member from the board (MANUAL) or from a chat (CHAT), or the assistant (AGENT)
export type DealSource = 'MANUAL' | 'CHAT' | 'AGENT'

// Mirrors StageTotalOut: what a stage's deals are worth in one currency
interface MoneyTotal {
  currency: string
  amount: string
}

// Mirrors StageOut: one column of the pipeline, with the count and value of the deals the filters take in
export interface Stage {
  id: string
  name: string
  kind: StageKind
  deal_count: number
  totals: MoneyTotal[]
}

// Mirrors DealOut
export interface Deal {
  id: string
  client_id: string
  client_name: string | null // null: the client gave no name and has no WhatsApp name
  client_phone_number: string | null
  stage_id: string
  title: string
  value: string | null
  currency: string | null // set exactly when there is a value
  owner_member_id: string | null
  expected_close_date: string | null // YYYY-MM-DD
  status: DealStatus // follows the stage's kind
  lost_reason: string | null
  source: DealSource
  source_chat_id: string | null // the chat a CHAT or AGENT deal came from; null once it's gone
  created_at: string
  updated_at: string
}

// Mirrors DealActivityOut: one line of a deal's timeline
export interface DealActivity {
  id: string
  kind: DealActivityKind
  actor: DealActivityActor // who made it: a member, the assistant or a rule (the win by a sale)
  stage_id: string | null // the stage it went into; a note or an edit has none
  from_stage_id: string | null // the stage a move or a win left
  member_id: string | null // a member's line: who; null once they've left
  chat_id: string | null // the assistant's line: the chat it was in; null once that is gone
  text: string | null // the note, why a deal was lost, the assistant's summary, how its request changed, or the sale
  reason: string | null // why the assistant did it: only its lines have one
  changes: Record<string, [string | null, string | null]> | null // an edit: each field as [before, after]
  created_at: string
}

// Mirrors DealDetailsIn: what a member edits, replaced whole. Value and currency go together
export interface DealDetailsInput {
  title: string
  value: string | null
  currency: string | null
  owner_member_id: string | null
  expected_close_date: string | null
}

// Mirrors DealIn
export interface AddDealInput extends DealDetailsInput {
  client_id: string
  stage_id: string | null // the first stage when null
  chat_id?: string // the client's chat it comes from: the deal's source is CHAT, else MANUAL
}

// Mirrors CrmSettingsOut and CrmSettingsIn
export interface DealSettings {
  win_deals_on_sale: boolean // an order placed or an appointment booked moves the client's deal to Won
  agent_manages_leads: boolean // the assistant edits, moves and loses its chat's leads, with its reasons
}

// Mirrors DealMoveIn: a stage, between the cards it lands under and above. None of either: the bottom
export interface MoveDealInput {
  stage_id: string
  previous_deal_id?: string
  next_deal_id?: string
  lost_reason?: string // why, moving into the lost stage
}

// A card put in a stage: dropped between two cards (index: among the stage's other cards), or sent to the bottom of a
// stage (index null: the stage selects of the drawer and the phone)
export interface DealMove extends Pick<MoveDealInput, 'previous_deal_id' | 'next_deal_id' | 'lost_reason'> {
  deal: Deal
  stage: Stage
  index: number | null
}

// Limits copied from the backend (crm/domain/entities.py), for client-side checks
export const DEAL_TITLE_MAX_LENGTH = 100
export const LOST_REASON_MAX_LENGTH = 200
export const NOTE_MAX_LENGTH = 1000
export const DEFAULT_CURRENCY = 'USD'

// What GET /deals can be ordered by; POSITION is a stage's board order
export type DealSort = 'POSITION' | 'CREATED' | 'VALUE' | 'CLOSE_DATE' | 'TITLE'

export const isFinished = (kind: StageKind) => kind !== 'OPEN'

// "$300.00 · €12.00": a stage's value, one amount per currency; null when it holds nothing worth anything
export function formatTotals(totals: MoneyTotal[]) {
  return totals.length > 0 ? totals.map((total) => formatMoney(total.amount, total.currency)).join(' · ') : null
}

export function dealValueLabel(deal: Pick<Deal, 'value' | 'currency'>) {
  return deal.value !== null && deal.currency !== null ? formatMoney(deal.value, deal.currency) : null
}

// How a card names its client: who they are, else their number
export function dealClientLabel(deal: Pick<Deal, 'client_name' | 'client_phone_number'>) {
  return deal.client_name ?? deal.client_phone_number ?? t('Unknown client')
}
