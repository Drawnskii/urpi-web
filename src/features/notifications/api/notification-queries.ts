import { queryOptions } from '@tanstack/react-query'

import { notificationApi } from './notification-api'

export const notificationKeys = {
  all: ['notifications'] as const,
  settings: () => [...notificationKeys.all, 'settings'] as const,
  feed: () => [...notificationKeys.all, 'feed'] as const,
}

export const notificationQueries = {
  settings: () => queryOptions({ queryKey: notificationKeys.settings(), queryFn: notificationApi.settings }),
  // Kept fresh by the live events stream (notification-events.ts)
  feed: () => queryOptions({ queryKey: notificationKeys.feed(), queryFn: notificationApi.feed }),
}
