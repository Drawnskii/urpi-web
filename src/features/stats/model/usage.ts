// Mirrors app/modules/usage/api/schemas.py (GET /usage). Money is a decimal string of US dollars on the wire

type UsagePurpose =
  | 'REPLY_GENERATION'
  | 'INTENT_CLASSIFICATION'
  | 'MEMORY_SUMMARY'
  | 'KNOWLEDGE_EXTRACTION'
  | 'EMBEDDING_DOCUMENTS'
  | 'EMBEDDING_QUERY'
  | 'AUDIO_TRANSCRIPTION'
  | 'RECEIPT_READING'
  | 'TEST_CHAT'

export interface UsageSummary {
  first_day: string
  last_day: string
  timezone: string
  cost_usd: string
  saved_by_cache_usd: string
  replies: number // client turns Urpi wrote a reply for
  cost_per_reply_usd: string | null
  p95_cost_per_reply_usd: string | null // 19 replies of 20 cost this or less
  by_purpose: { purpose: UsagePurpose; calls: number; failed: number; cost_usd: string }[] // the dearest first
  days: { day: string; cost_usd: string }[] // every day of the range
}

export const PURPOSE_LABELS: Record<UsagePurpose, string> = {
  REPLY_GENERATION: 'Writing replies',
  INTENT_CLASSIFICATION: 'Understanding messages',
  MEMORY_SUMMARY: 'Remembering long chats',
  KNOWLEDGE_EXTRACTION: 'Reading what you gave it',
  EMBEDDING_DOCUMENTS: 'Preparing your knowledge for search',
  EMBEDDING_QUERY: 'Searching your knowledge',
  AUDIO_TRANSCRIPTION: 'Listening to voice notes',
  RECEIPT_READING: 'Reading payment receipts',
  TEST_CHAT: 'Test chat',
}

// Fractions of a cent are the usual size: up to 4 decimals, and never "$0.00" for something that cost
const SMALLEST = 0.0001
const usd = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 4 })

export function formatCost(amount: string | number) {
  const value = Number(amount)
  return value > 0 && value < SMALLEST ? `< ${usd.format(SMALLEST)}` : usd.format(value)
}
