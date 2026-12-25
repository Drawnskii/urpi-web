import { Link } from '@tanstack/react-router'

import { t } from '@/shared/i18n'
import { formatDateTime, formatListTime } from '@/shared/lib'
import { cn } from '@/shared/lib/utils'

import { notificationLabel, notificationTarget, type Notification } from '../model/notification'

interface NotificationListProps {
  items: Notification[]
  onOpen: (item: Notification) => void
}

// The newest first, each a link to what it's about
export function NotificationList({ items, onOpen }: NotificationListProps) {
  if (items.length === 0) {
    return <p className="p-4 text-center text-muted-foreground">{t('Nothing yet.')}</p>
  }

  return (
    <ul className="max-h-96 overflow-y-auto">
      {items.map((item) => {
        const isUnread = item.read_at === null
        return (
          <li key={item.id} className="border-b last:border-b-0">
            <Link
              {...notificationTarget(item)}
              onClick={() => onOpen(item)}
              className="flex items-start gap-2 px-3 py-2.5 outline-hidden hover:bg-muted focus-visible:bg-muted"
            >
              <span
                aria-hidden="true"
                className={cn('mt-1.5 size-2 shrink-0 rounded-full', isUnread && 'bg-primary dark:bg-secondary')}
              />
              <span className="min-w-0 flex-1">
                <span className={cn('block', isUnread && 'font-medium')}>
                  {isUnread && <span className="sr-only">{t('Unread:')}{' '}</span>}
                  {notificationLabel(item.type)}
                </span>
                {item.chat_name && <span className="block truncate text-muted-foreground">{item.chat_name}</span>}
              </span>
              <time
                dateTime={item.updated_at}
                title={formatDateTime(item.updated_at)}
                className="shrink-0 text-caption text-muted-foreground"
              >
                {formatListTime(item.updated_at)}
              </time>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
