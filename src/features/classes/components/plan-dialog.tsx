import { Dialog, DialogContent } from '@/shared/components/ui/dialog'

import type { ClassType, Plan } from '../model/classes'
import { PlanForm } from './plan-form'

interface PlanDialogProps {
  classTypes: ClassType[]
  plan?: Plan // none: a new one
  onClose: () => void
}

export function PlanDialog({ classTypes, plan, onClose }: PlanDialogProps) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <PlanForm classTypes={classTypes} plan={plan} onSaved={onClose} onCancel={onClose} />
      </DialogContent>
    </Dialog>
  )
}
