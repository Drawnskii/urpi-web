import { t } from '@/shared/i18n'

// What Urpi's staff tell every business (GET /announcements): planned maintenance above all

export type AnnouncementLevel = 'INFO' | 'WARNING'

// Mirrors LiveAnnouncementOut: the notices showing now
export interface LiveAnnouncement {
  id: string
  message: string
  level: AnnouncementLevel
  starts_at: string
  ends_at: string | null // null: until staff take it down
}

export const ANNOUNCEMENT_LEVELS: Record<AnnouncementLevel, string> = { INFO: t('Information'), WARNING: t('Warning') }
