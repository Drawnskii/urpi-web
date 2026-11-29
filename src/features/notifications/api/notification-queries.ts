import { queryOptions } from '@tanstack/react-query'

import { notificationApi } from './notification-api'

export const notificationQueries = {
  settings: () => queryOptions({ queryKey: ['notifications', 'settings'], queryFn: notificationApi.settings }),
}
