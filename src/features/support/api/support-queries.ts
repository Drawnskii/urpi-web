import { queryOptions } from '@tanstack/react-query'

import { supportApi } from './support-api'

export const supportKeys = {
  all: ['support'] as const,
  session: () => [...supportKeys.all, 'session'] as const,
  security: () => [...supportKeys.all, 'security'] as const,
}

export const supportQueries = {
  // Asked again now and then: the owner may end it, and another tab may have switched its mode
  session: () =>
    queryOptions({ queryKey: supportKeys.session(), queryFn: supportApi.session, retry: false, refetchInterval: 60_000 }),
  // Entering spends the ticket, so it runs once however often the page renders
  enter: (ticket: string) =>
    queryOptions({
      queryKey: [...supportKeys.all, 'enter', ticket],
      queryFn: async () => {
        await supportApi.enter(ticket)
        return true
      },
      staleTime: Infinity,
      gcTime: Infinity,
      retry: false,
    }),
  security: () => queryOptions({ queryKey: supportKeys.security(), queryFn: supportApi.security }),
}
