import { createFileRoute } from '@tanstack/react-router'

import { knowledgeQueries } from '@/features/knowledge'
import { KnowledgePage } from '@/pages/knowledge/knowledge-page'
import { KnowledgePageSkeleton } from '@/pages/knowledge/knowledge-page-skeleton'

// Every member reads it (the backend lets them); writing needs MANAGE_AGENT, which the page asks
export const Route = createFileRoute('/_app/knowledge')({
  loader: ({ context }) => context.queryClient.ensureQueryData(knowledgeQueries.document()),
  pendingComponent: KnowledgePageSkeleton,
  component: KnowledgePage,
})
