import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { BellIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/shared/components/ui/button'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/shared/components/ui/popover'
import { t } from '@/shared/i18n'

import { useMarkNotificationsRead } from '../api/notification-mutations'
import { notificationQueries } from '../api/notification-queries'
import { useNotificationAlerts } from '../hooks/use-notification-alerts'
import { usePush } from '../hooks/use-push'
import { useUnreadTitle } from '../hooks/use-unread-title'
import { badgeText, notificationTarget, type Notification } from '../model/notification'
import { NotificationList } from './notification-list'

interface NotificationBellProps {
  userId: string
}

// In the shell's header, on every page: the unread count, the newest notifications, what interrupts
// the member (toast, sound, the tab's title) and the app's side of push
export function NotificationBell({ userId }: NotificationBellProps) {
  const feed = useQuery(notificationQueries.feed())
  const markRead = useMarkNotificationsRead()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const unread = feed.data?.unread_count ?? 0

  // null: all of them
  function markAsRead(notificationId: string | null) {
    markRead.mutate(notificationId, { onError: (error) => toast.error(error.message) })
  }

  function handleOpenItem(item: Notification) {
    setIsOpen(false)
    if (item.read_at === null) markAsRead(item.id)
  }

  useNotificationAlerts(feed.data?.items, (item) => {
    handleOpenItem(item)
    void navigate(notificationTarget(item))
  })
  useUnreadTitle(unread)
  usePush(userId)

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={unread > 0 ? t('Notifications, {unread} unread', { unread }) : t('Notifications')}
        >
          <BellIcon aria-hidden="true" />
          {unread > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 min-w-4 rounded-full bg-primary px-1 text-[0.625rem] leading-4 font-medium text-primary-foreground"
            >
              {badgeText(unread)}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" collisionPadding={8} className="w-80 max-w-[calc(100vw-1rem)] gap-0 p-0">
        <div className="flex items-center justify-between gap-2 border-b py-1.5 pr-1.5 pl-3">
          <PopoverTitle>{t('Notifications')}</PopoverTitle>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={unread === 0 || markRead.isPending}
            onClick={() => markAsRead(null)}
          >
            {t('Mark all read')}
          </Button>
        </div>
        {feed.data ? (
          <NotificationList items={feed.data.items} onOpen={handleOpenItem} />
        ) : (
          <div className="flex flex-col items-center gap-2 p-4 text-muted-foreground">
            {feed.isError ? (
              <>
                <p role="alert">{t('Couldn’t load your notifications.')}</p>
                <Button type="button" variant="outline" size="sm" onClick={() => void feed.refetch()}>
                  {t('Try again')}
                </Button>
              </>
            ) : (
              <p>{t('Loading…')}</p>
            )}
          </div>
        )}
        <Link
          to="/notifications"
          onClick={() => setIsOpen(false)}
          className="border-t px-3 py-2 text-center text-muted-foreground outline-hidden hover:bg-muted focus-visible:bg-muted pointer-coarse:py-3"
        >
          {t('Notification settings')}
        </Link>
      </PopoverContent>
    </Popover>
  )
}
