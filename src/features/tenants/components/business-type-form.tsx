import { useState, type SubmitEvent } from 'react'
import { toast } from 'sonner'

import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

import { useChangeBusinessType } from '../api/tenant-mutations'
import { useCurrentTenant } from '../hooks/use-current-tenant'
import { BusinessTypePicker } from './business-type-picker'

// Pick another type and save: its modules go on, none goes off
export function BusinessTypeForm() {
  const tenant = useCurrentTenant()
  const [picked, setPicked] = useState(tenant?.business_type ?? null)
  const change = useChangeBusinessType()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (picked) change.mutate(picked, { onError: (error) => toast.error(error.message) })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <BusinessTypePicker value={picked} onChange={setPicked} disabled={change.isPending} />
      <p className="text-body-sm text-muted-foreground">{t('Saving turns on the new type’s modules. None is turned off.')}</p>
      <Button type="submit" className="self-start" disabled={picked === tenant?.business_type || change.isPending}>
        {change.isPending ? t('Saving…') : t('Save')}
      </Button>
    </form>
  )
}
