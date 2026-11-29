import { createFileRoute } from '@tanstack/react-router'

import { savedReplyQueries } from '@/features/chats'
import { SavedRepliesPage } from '@/pages/saved-replies/saved-replies-page'
import { SavedRepliesPageSkeleton } from '@/pages/saved-replies/saved-replies-page-skeleton'

export const Route = createFileRoute('/_app/saved-replies')({
  loader: ({ context }) => context.queryClient.ensureQueryData(savedReplyQueries.list()),
  pendingComponent: SavedRepliesPageSkeleton,
  component: SavedRepliesPage,
})
