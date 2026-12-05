import { useMutation, useQueryClient } from '@tanstack/react-query'

import type { Client } from '../model/client'
import { clientApi } from './client-api'
import { clientKeys } from './client-queries'

export function useAddClient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: clientApi.add,
    // The new client belongs in every search and list, and their order comes from the backend
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: clientKeys.searches() }),
        queryClient.invalidateQueries({ queryKey: clientKeys.lists() }),
      ]),
  })
}

export function useChangeClientProfile(clientId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: Parameters<typeof clientApi.changeProfile>[1]) => clientApi.changeProfile(clientId, input),
    onSuccess: (client) => {
      queryClient.setQueryData<Client>(clientKeys.detail(clientId), client)
      // The lists show tags, and the tag filter offers them
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: clientKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: clientKeys.tags() }),
      ])
    },
  })
}

// The name is shown by the chats and the deals too, and their keys aren't this feature's to name: what no page is
// showing is dropped, so a loader can't hand it back, and the rest is refetched
export function useRenameClient(clientId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: Parameters<typeof clientApi.rename>[1]) => clientApi.rename(clientId, input),
    onSuccess: (client) => {
      queryClient.setQueryData<Client>(clientKeys.detail(clientId), client)
      queryClient.removeQueries({ type: 'inactive' })
      return queryClient.invalidateQueries()
    },
  })
}
