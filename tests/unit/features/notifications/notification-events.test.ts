import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it } from 'vitest'

import { notificationLiveEvents } from '@/features/notifications/api/notification-events'
import type { NotificationFeed } from '@/features/notifications/model/notification'
import { notification } from '@tests/fakes/notification'

const FEED_KEY = ['notifications', 'feed']

const feed = (unread: number): NotificationFeed => ({ items: [notification()], unread_count: unread })

describe('notificationLiveEvents', () => {
  it('writes the list the server pushed, no request', () => {
    const queryClient = new QueryClient()
    queryClient.setQueryData(FEED_KEY, feed(1))

    notificationLiveEvents(queryClient).events['notifications.changed'](feed(0))

    expect(queryClient.getQueryData<NotificationFeed>(FEED_KEY)?.unread_count).toBe(0)
  })

  it('reads the list again on resync', () => {
    const queryClient = new QueryClient()
    queryClient.setQueryData(FEED_KEY, feed(1))

    notificationLiveEvents(queryClient).events.resync({})

    expect(queryClient.getQueryState(FEED_KEY)?.isInvalidated).toBe(true)
  })
})
