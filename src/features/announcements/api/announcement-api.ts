import { http } from '@/shared/api'

import type { LiveAnnouncement } from '../model/announcement'

export const announcementApi = {
  live: () => http<LiveAnnouncement[]>('/announcements'),
}
