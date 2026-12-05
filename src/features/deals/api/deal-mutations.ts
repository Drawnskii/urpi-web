import { useMutation, useQueryClient } from '@tanstack/react-query'

import type { DealActivity, DealMove } from '../model/deal'
import { dealApi } from './deal-api'
import { applyMove, replaceDeal, restoreDeals, snapshotDeals } from './deal-cache'
import { dealKeys } from './deal-queries'

export function useAddDeal() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: dealApi.add,
    // Its place is the backend's (the bottom of its stage), and every count and total changes
    onSuccess: () => queryClient.invalidateQueries({ queryKey: dealKeys.all }),
  })
}

export function useChangeDeal() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ dealId, input }: { dealId: string; input: Parameters<typeof dealApi.change>[1] }) =>
      dealApi.change(dealId, input),
    onSuccess: (deal) => {
      replaceDeal(queryClient, deal)
      // The value may have changed: a column's total, and what the filters take in
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: dealKeys.pipelines() }),
        queryClient.invalidateQueries({ queryKey: dealKeys.tables() }),
      ])
    },
  })
}

export function useChangeDealSettings() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: dealApi.changeSettings,
    onSuccess: (settings) => queryClient.setQueryData(dealKeys.settings(), settings),
  })
}

export function useMoveDeal() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ deal, stage, previous_deal_id, next_deal_id, lost_reason }: DealMove) =>
      dealApi.move(deal.id, { stage_id: stage.id, previous_deal_id, next_deal_id, lost_reason }),
    // Optimistic: waiting is noticeable, a refusal is rare, and it's put back below
    onMutate: async ({ deal, stage, index }) => {
      await queryClient.cancelQueries({ queryKey: dealKeys.all })
      const snapshot = snapshotDeals(queryClient)
      applyMove(queryClient, deal, stage, index)
      return { snapshot }
    },
    onError: (_error, _variables, context) => {
      if (context) restoreDeals(queryClient, context.snapshot)
    },
    // Either way what the backend now holds wins: the positions, the totals, the timeline
    onSettled: (_deal, _error, { deal }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: dealKeys.columns() }),
        queryClient.invalidateQueries({ queryKey: dealKeys.pipelines() }),
        queryClient.invalidateQueries({ queryKey: dealKeys.tables() }),
        queryClient.invalidateQueries({ queryKey: dealKeys.activities(deal.id) }),
      ]),
  })
}

export function useAddDealNote(dealId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (text: string) => dealApi.addNote(dealId, text),
    // The response is the new last line, so the timeline needs no refetch
    onSuccess: (note) =>
      queryClient.setQueryData<DealActivity[]>(dealKeys.activities(dealId), (lines) => lines && [...lines, note]),
  })
}
