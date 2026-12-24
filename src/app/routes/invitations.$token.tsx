import { createFileRoute } from '@tanstack/react-router'

import { requireUser } from '@/app/session'
import { InvitationPage } from '@/pages/invitations/invitation-page'

// Outside the _app layout: it needs a signed-in user, and none of their businesses. Someone new signs up first
// and comes back here
export const Route = createFileRoute('/invitations/$token')({
  beforeLoad: ({ context, location }) => requireUser(context.queryClient, location),
  component: InvitationPage,
})
