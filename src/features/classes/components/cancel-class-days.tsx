import { CalendarXIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/shared/components/ui/button'

import { useChangeClassDay } from '../api/classes-mutations'
import { toldLabel } from '../model/classes'

// Cancels several classes on their dates at once, telling the clients with a seat by the business's template: before a
// date is closed, since a closed date's classes are no longer listed
export function CancelClassDays({ classes }: { classes: { slotId: string; day: string }[] }) {
  const change = useChangeClassDay()
  const [isPending, setIsPending] = useState(false) // for the whole run, not each call of it

  async function handleCancel() {
    setIsPending(true)
    let clients = 0
    let told = 0
    try {
      for (const { slotId, day } of classes) {
        const result = await change.mutateAsync({
          slotId,
          day,
          kind: 'CANCELLED',
          start: null,
          end: null,
          room: null,
          reason: null,
          notify: true,
        })
        clients += result.clients
        told += result.told
      }
      toast.success(`Classes cancelled. ${toldLabel({ clients, told })}`)
    } catch (error) {
      toast.error((error as Error).message)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Button type="button" variant="outline" size="sm" className="self-start" disabled={isPending} onClick={() => void handleCancel()}>
      <CalendarXIcon aria-hidden="true" />
      {isPending
        ? 'Cancelling…'
        : `Cancel ${classes.length === 1 ? 'this class' : `these ${classes.length} classes`} and tell the clients`}
    </Button>
  )
}
