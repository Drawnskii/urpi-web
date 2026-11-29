import type { QueryClient } from '@tanstack/react-query'

import type { LiveEventsSubscriber } from '@/shared/api'
import { patchOrRefetch } from '@/shared/lib'

import type { NotificationFeed } from '../model/notification'
import { notificationKeys } from './notification-queries'

// The member's part of the live events stream: whenever one of their notifications arrives or is
// read (in any tab), and after a reconnection, the server pushes their whole list as it is now, so
// the cache takes it as is
export function notificationLiveEvents(queryClient: QueryClient): LiveEventsSubscriber {
  const queryKey = notificationKeys.feed()
  return {
    events: {
      'notifications.changed': (data) =>
        patchOrRefetch<NotificationFeed>(queryClient, queryKey, () => data as NotificationFeed),
      // Rare: more was missed than the server replays: read it again
      resync: () => void queryClient.invalidateQueries({ queryKey }),
    },
  }
}
