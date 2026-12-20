// The admin app's configuration page: the notices to every business (GET and POST /admin/announcements), and the AI
// prices and Urpi's own intentions and tools it shows (GET /admin/config/*). Money is a decimal string of US dollars
import type { AnnouncementLevel, LiveAnnouncement } from '@/features/announcements'

export const ANNOUNCEMENT_MAX_LENGTH = 300

// Mirrors AnnouncementOut
export interface Announcement extends LiveAnnouncement {
  ended_at: string | null // staff took it down early
  created_by: string
}

export interface PublishAnnouncementInput {
  message: string
  level: AnnouncementLevel
  starts_at: string | null // null: now
  ends_at: string | null // null: until staff take it down
}

// How long a notice shows, counted from its start: the minutes, by what staff pick
export type NoticeDuration = 'open' | '30' | '60' | '180' | '720' | '1440'

export const NOTICE_DURATIONS: Record<NoticeDuration, string> = {
  open: 'Until I take it down',
  30: '30 minutes',
  60: '1 hour',
  180: '3 hours',
  720: '12 hours',
  1440: '24 hours',
}

// The notice's window from what the form says: a day and a time of the viewer's, none for now; the end by a duration
export function noticeWindow(day: string, time: string, duration: NoticeDuration, now = new Date()) {
  const start = day ? new Date(`${day}T${time}:00`) : null
  const from = start ?? now
  return {
    starts_at: start ? start.toISOString() : null,
    ends_at: duration === 'open' ? null : new Date(from.getTime() + Number(duration) * 60_000).toISOString(),
  }
}

export type NoticeStatus = 'Showing' | 'Scheduled' | 'Over'

export function noticeStatus({ starts_at, ends_at, ended_at }: Announcement, now = Date.now()): NoticeStatus {
  if (ended_at || (ends_at && Date.parse(ends_at) <= now)) return 'Over'
  return Date.parse(starts_at) > now ? 'Scheduled' : 'Showing'
}

// Mirrors ModelPriceOut: the job each model does and what it costs per million tokens
export interface ModelPrice {
  job: string
  model: string
  usd_per_million_input: string
  usd_per_million_cached_input: string
  usd_per_million_output: string
}

export const MODEL_JOB_LABELS: Record<string, string> = {
  reply: 'Answers clients',
  extraction: 'Reads documents',
  summary: 'Chat memory',
  transcription: 'Voice notes',
  embedding: 'Searches knowledge',
}

// Mirrors AgentCatalogOut
export interface AgentCatalog {
  intentions: { adjective: string; description: string; route: string; threshold: string; tools: string[] }[]
  tools: { name: string; description: string; requires_confirmation: boolean; is_always_on: boolean }[]
}

// The features staff switch per business (the backend's registry), and what each does
export const FEATURE_LABELS: Record<string, { label: string; text: string }> = {
  INTERACTIVE_REPLIES: { label: 'Reply buttons', text: 'The agent may put a button under a reply.' },
}
