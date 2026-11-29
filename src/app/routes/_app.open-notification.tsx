import { createFileRoute, redirect } from '@tanstack/react-router'

import { openPush, parseOpenSearch } from '@/features/notifications'

// Where a tapped push lands (public/sw.js): marks it read and goes on to what it's about
export const Route = createFileRoute('/_app/open-notification')({
  validateSearch: parseOpenSearch,
  beforeLoad: async ({ search, context }) => {
    throw redirect(await openPush(search, context.queryClient))
  },
})
