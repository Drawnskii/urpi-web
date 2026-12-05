import { keepPreviousData, queryOptions } from '@tanstack/react-query'

import { CLIENTS_PAGE_SIZE, type ClientsSearch } from '../model/client-filters'
import { clientApi } from './client-api'

// A picker lists this many at a time: whoever isn't there narrows the search
const SEARCH_LIMIT = 20

// The mutations write the cache by these keys: change both together
export const clientKeys = {
  all: ['clients'] as const,
  searches: () => [...clientKeys.all, 'search'] as const,
  lists: () => [...clientKeys.all, 'list'] as const,
  list: (search: ClientsSearch) => [...clientKeys.lists(), search.q, search.tag, search.page] as const,
  detail: (clientId: string) => [...clientKeys.all, 'detail', clientId] as const,
  tags: () => [...clientKeys.all, 'tags'] as const,
}

export const clientQueries = {
  // The clients whose name or number has the text in it; an empty text is the first of them all
  search: (search: string) =>
    queryOptions({
      queryKey: [...clientKeys.searches(), search] as const,
      queryFn: () => clientApi.find({ search: search || undefined, limit: SEARCH_LIMIT }),
    }),
  tags: () =>
    queryOptions({
      queryKey: clientKeys.tags(),
      queryFn: clientApi.listTags,
    }),
  // A page of the clients list, and one more to know whether there is a next page: the backend gives no total
  list: (search: ClientsSearch) =>
    queryOptions({
      queryKey: clientKeys.list(search),
      queryFn: () =>
        clientApi.find({
          search: search.q,
          tag: search.tag,
          limit: CLIENTS_PAGE_SIZE + 1,
          offset: (search.page - 1) * CLIENTS_PAGE_SIZE,
        }),
      placeholderData: keepPreviousData, // the old page stays while the next one comes
    }),
  detail: (clientId: string) =>
    queryOptions({
      queryKey: clientKeys.detail(clientId),
      queryFn: () => clientApi.get(clientId),
    }),
}
