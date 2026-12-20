import { createFileRoute } from '@tanstack/react-router'

import { SupportPage } from '@/pages/support/support-page'

// Public: outside the _app layout, so no session is needed. Urpi support's way into a business, and out
export const Route = createFileRoute('/support')({
  component: SupportPage,
})
