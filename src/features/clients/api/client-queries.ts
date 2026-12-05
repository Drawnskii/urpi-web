import { queryOptions } from '@tanstack/react-query'

import { clientApi } from './client-api'

// A picker lists this many at a time: whoever isn't there narrows the search
const SEARCH_LIMIT = 20

export const clientQueries = {
  all: () => ['clients'] as const,
  searches: () => [...clientQueries.all(), 'search'] as const,
  // The clients whose name or number has the text in it; an empty text is the first of them all
  search: (search: string) =>
    queryOptions({
      queryKey: [...clientQueries.searches(), search] as const,
      queryFn: () => clientApi.find({ search: search || undefined, limit: SEARCH_LIMIT }),
    }),
  tags: () =>
    queryOptions({
      queryKey: [...clientQueries.all(), 'tags'] as const,
      queryFn: clientApi.listTags,
    }),
}
