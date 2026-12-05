import { useMutation, useQueryClient } from '@tanstack/react-query'

import { clientApi } from './client-api'
import { clientQueries } from './client-queries'

export function useAddClient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: clientApi.add,
    // The new client belongs in every search, and the lists' order comes from the backend
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clientQueries.searches() }),
  })
}
