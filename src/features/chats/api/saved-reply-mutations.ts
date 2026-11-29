import { useMutation, useQueryClient } from '@tanstack/react-query'

import type { SavedReplyInput } from '../model/saved-reply'
import { savedReplyApi } from './saved-reply-api'
import { savedReplyQueries } from './saved-reply-queries'

// After each write the list is read again, in the server's order. Returned, so the mutation stays
// pending until the page shows the change
function useListRefresh() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: savedReplyQueries.list().queryKey })
}

export function useAddSavedReply() {
  return useMutation({ mutationFn: savedReplyApi.add, onSuccess: useListRefresh() })
}

export function useChangeSavedReply(id: string) {
  return useMutation({
    mutationFn: (input: SavedReplyInput) => savedReplyApi.change(id, input),
    onSuccess: useListRefresh(),
  })
}

export function useRemoveSavedReply(id: string) {
  return useMutation({ mutationFn: () => savedReplyApi.remove(id), onSuccess: useListRefresh() })
}
