import { t } from '@/shared/i18n'

// Mirrors app/modules/usage/api/schemas.py (GET /usage). Money is a decimal string of US dollars on the wire

export type UsagePurpose =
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
  REPLY_GENERATION: t('Writing replies'),
  INTENT_CLASSIFICATION: t('Understanding messages'),
  MEMORY_SUMMARY: t('Remembering long chats'),
  KNOWLEDGE_EXTRACTION: t('Reading what you gave it'),
  EMBEDDING_DOCUMENTS: t('Preparing your knowledge for search'),
  EMBEDDING_QUERY: t('Searching your knowledge'),
  AUDIO_TRANSCRIPTION: t('Listening to voice notes'),
  RECEIPT_READING: t('Reading payment receipts'),
  TEST_CHAT: t('Test chat'),
}
