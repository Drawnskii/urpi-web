import { useQuery } from '@tanstack/react-query'

import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { formatDateTime } from '@/shared/lib'

import { announcementQueries } from '../api/announcement-queries'

// What Urpi tells every business, above the header on every page: each notice on its own line, a warning drawn louder.
// Nothing at all while there is nothing to say, or while it can't be read
export function AnnouncementBanner() {
  const { data: announcements } = useQuery(announcementQueries.live())

  if (!announcements?.length) return null

  return (
    <ul aria-label={t('Notices from Urpi')} className="flex-col">
      {announcements.map(({ id, message, level, ends_at }) => (
        <li
          key={id}
          className={cn(
            'border-b px-4 py-2 text-body-sm',
            level === 'WARNING' ? 'border-l-4 border-l-primary bg-primary/10 font-medium text-foreground' : 'bg-muted text-muted-foreground',
          )}
        >
          <output className="block">
            {message}
            {ends_at && <span className="text-muted-foreground">{' '}{t('· until {dateTime}', { dateTime: formatDateTime(ends_at) })}</span>}
          </output>
        </li>
      ))}
    </ul>
  )
}
