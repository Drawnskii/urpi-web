import { useState, type SubmitEvent } from 'react'
import { toast } from 'sonner'

import { Button } from '@/shared/components/ui/button'

import { useChangeBusinessType } from '../api/tenant-mutations'
import { useCurrentTenant } from '../hooks/use-current-tenant'
import { isOwner } from '../model/tenant'
import { BusinessTypePicker } from './business-type-picker'

// The owner picks another type and saves: its modules go on, none goes off. Others only see it
export function BusinessTypeForm() {
  const tenant = useCurrentTenant()
  const [picked, setPicked] = useState(tenant?.business_type ?? null)
  const change = useChangeBusinessType()
  const canChange = isOwner(tenant)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (picked) change.mutate(picked, { onError: (error) => toast.error(error.message) })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <BusinessTypePicker value={picked} onChange={setPicked} disabled={!canChange || change.isPending} />
      {canChange && (
        <>
          <p className="text-body-sm text-muted-foreground">
            Saving turns on the new type’s modules. None is turned off.
          </p>
          <Button type="submit" className="self-start" disabled={picked === tenant?.business_type || change.isPending}>
            {change.isPending ? 'Saving…' : 'Save'}
          </Button>
        </>
      )}
    </form>
  )
}
