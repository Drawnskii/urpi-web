import { queryOptions } from '@tanstack/react-query'

import { readPushState } from '../model/push-device'
import { notificationApi } from './notification-api'

export const notificationKeys = {
  all: ['notifications'] as const,
  settings: () => [...notificationKeys.all, 'settings'] as const,
  feed: () => [...notificationKeys.all, 'feed'] as const,
  push: () => [...notificationKeys.all, 'push'] as const,
  alertNumber: () => [...notificationKeys.all, 'alert-number'] as const,
  team: () => [...notificationKeys.all, 'team'] as const,
}

// How soon a code sent from the member's phone shows
const CODE_CHECK_MS = 3000

export const notificationQueries = {
  settings: () => queryOptions({ queryKey: notificationKeys.settings(), queryFn: notificationApi.settings }),
  // Kept fresh by the live events stream (notification-events.ts)
  feed: () => queryOptions({ queryKey: notificationKeys.feed(), queryFn: notificationApi.feed }),
  // This browser's own state, not the server's: read again each time it's shown
  push: () => queryOptions({ queryKey: notificationKeys.push(), queryFn: readPushState, staleTime: 0 }),
  // Read again while a code waits: it's confirmed from the member's phone
  alertNumber: () =>
    queryOptions({
      queryKey: notificationKeys.alertNumber(),
      queryFn: notificationApi.alertNumber,
      refetchInterval: (query) => (query.state.data?.code ? CODE_CHECK_MS : false),
    }),
  team: () => queryOptions({ queryKey: notificationKeys.team(), queryFn: notificationApi.teamAlerts }),
}
