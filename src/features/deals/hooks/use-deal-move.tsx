import { useState } from 'react'
import { toast } from 'sonner'

import { isApiError } from '@/shared/api'
import { t } from '@/shared/i18n'

import { useMoveDeal } from '../api/deal-mutations'
import { LostReasonDialog } from '../components/lost-reason-dialog'
import type { Deal, DealMove } from '../model/deal'

// Moves a deal to a stage. The lost stage asks why first (lostDialog is that question: render it); a refusal is
// told in a toast. onMoved gets the deal as the backend answered it
export function useDealMove({ onMoved }: { onMoved?: (deal: Deal) => void } = {}) {
  const move = useMoveDeal()
  const [pendingLoss, setPendingLoss] = useState<DealMove | null>(null)

  function submit(plan: DealMove) {
    move.mutate(plan, {
      onSuccess: onMoved,
      onError: (error) =>
        toast.error(
          isApiError(error) && error.code === 'DealOrderChangedError'
            ? t('The board changed while you moved that. It is showing the latest.')
            : t('Could not move {title}: {message}', { title: plan.deal.title, message: error.message }),
        ),
    })
  }

  function request(plan: DealMove) {
    if (plan.stage.kind === 'LOST' && plan.deal.stage_id !== plan.stage.id) setPendingLoss(plan)
    else submit(plan)
  }

  const lostDialog = pendingLoss && (
    <LostReasonDialog
      dealTitle={pendingLoss.deal.title}
      onCancel={() => setPendingLoss(null)}
      onConfirm={(reason) => {
        submit({ ...pendingLoss, lost_reason: reason || undefined })
        setPendingLoss(null)
      }}
    />
  )

  return { request, isPending: move.isPending, lostDialog }
}
