import { queryOptions } from '@tanstack/react-query'

import { announcementApi } from './announcement-api'

export const announcementQueries = {
  // A notice starts and ends by the clock, and staff may take one down: asked again every few minutes. Never worth
  // a retry or an error: the page works without it
  live: () =>
    queryOptions({
      queryKey: ['announcements', 'live'],
      queryFn: announcementApi.live,
      staleTime: 60_000,
      refetchInterval: 5 * 60_000,
      retry: false,
    }),
}
