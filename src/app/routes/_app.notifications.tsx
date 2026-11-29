import { createFileRoute } from '@tanstack/react-router'

import { notificationQueries } from '@/features/notifications'
import { NotificationsPage } from '@/pages/notifications/notifications-page'
import { NotificationsPageSkeleton } from '@/pages/notifications/notifications-page-skeleton'

export const Route = createFileRoute('/_app/notifications')({
  loader: ({ context }) => context.queryClient.ensureQueryData(notificationQueries.settings()),
  pendingComponent: NotificationsPageSkeleton,
  component: NotificationsPage,
})
