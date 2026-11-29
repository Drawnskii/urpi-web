import { createFileRoute } from '@tanstack/react-router'

import { notificationQueries } from '@/features/notifications'
import { tenantQueries } from '@/features/tenants'
import { NotificationsPage } from '@/pages/notifications/notifications-page'
import { NotificationsPageSkeleton } from '@/pages/notifications/notifications-page-skeleton'

export const Route = createFileRoute('/_app/notifications')({
  // The members too: the owner's list of the team's alerts names them
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(notificationQueries.settings()),
      context.queryClient.ensureQueryData(notificationQueries.alertNumber()),
      context.queryClient.ensureQueryData(tenantQueries.members()),
    ]),
  pendingComponent: NotificationsPageSkeleton,
  component: NotificationsPage,
})
