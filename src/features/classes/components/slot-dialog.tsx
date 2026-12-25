import type { ComponentProps } from 'react'

import { Dialog, DialogContent } from '@/shared/components/ui/dialog'

import { SlotView } from './slot-view'

export function SlotDialog(props: Omit<ComponentProps<typeof SlotView>, 'initial'>) {
  return (
    <Dialog open onOpenChange={(open) => !open && props.onClose()}>
      <DialogContent>
        <SlotView {...props} />
      </DialogContent>
    </Dialog>
  )
}
