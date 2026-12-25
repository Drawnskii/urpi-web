import { useSuspenseQuery } from '@tanstack/react-query'
import { PlusIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { t } from '@/shared/i18n'

import { useChangePaymentSettings, useRemoveMethod } from '../api/payments-mutations'
import { paymentsQueries } from '../api/payments-queries'
import { MAX_HOLD_HOURS, METHOD_KIND_LABELS, type PaymentMethod } from '../model/payments'
import { MethodDialog } from './method-dialog'

interface PaymentMethodsDialogProps {
  canManage: boolean // whoever manages the business sets them up; any member reads
  onClose: () => void
}

// How the business is paid and how long a client has to pay: what the agent tells a client who owes
export function PaymentMethodsDialog({ canManage, onClose }: PaymentMethodsDialogProps) {
  const id = useId()
  const { data: methods } = useSuspenseQuery(paymentsQueries.methods())
  const { data: settings } = useSuspenseQuery(paymentsQueries.settings())
  const [editing, setEditing] = useState<PaymentMethod | null | undefined>()
  const [enrollmentHours, setEnrollmentHours] = useState(String(settings.enrollment_hold_hours))
  const [orderHours, setOrderHours] = useState(String(settings.order_hold_hours))
  const [formError, setFormError] = useState<string>()
  const remove = useRemoveMethod()
  const save = useChangePaymentSettings()

  const hours = (value: string) => Number(value)
  const validHours = (value: string) => Number.isInteger(hours(value)) && hours(value) >= 1 && hours(value) <= MAX_HOLD_HOURS
  const changed =
    hours(enrollmentHours) !== settings.enrollment_hold_hours || hours(orderHours) !== settings.order_hold_hours

  function handleSaveHours() {
    if (!validHours(enrollmentHours) || !validHours(orderHours)) {
      return setFormError(t('The hours to pay are whole, from 1 to {MAX_HOLD_HOURS}', { MAX_HOLD_HOURS }))
    }
    setFormError(undefined)
    save.mutate(
      { enrollment_hold_hours: hours(enrollmentHours), order_hold_hours: hours(orderHours) },
      { onSuccess: () => toast.success(t('Saved')), onError: (error) => setFormError(error.message) },
    )
  }

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent>
          <DialogView
            title={t('How you get paid')}
            description={t('Clients are told these ways to pay when an order is accepted or a seat is reserved.')}
            onCancel={onClose}
            cancelLabel={t('Close')}
            error={formError}
          >
            <div className="flex flex-col gap-4">
              {methods.length === 0 ? (
                <p className="text-body-sm text-muted-foreground">
                  {t('No payment method yet: clients are not asked to pay until there is one that takes a transfer.')}
                </p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {methods.map((method) => (
                    <li key={method.id} className="flex flex-col gap-1 rounded-lg border p-3">
                      <span className="flex items-center gap-2">
                        <span className="min-w-0 flex-1 truncate font-medium">{method.label}</span>
                        <Badge variant="outline">{METHOD_KIND_LABELS[method.kind]}</Badge>
                        {!method.is_active && <Badge variant="secondary">{t('Off##method')}</Badge>}
                      </span>
                      <span className="text-body-sm text-muted-foreground wrap-break-word">{method.description}</span>
                      {canManage && (
                        <span className="flex gap-2">
                          <Button type="button" size="sm" variant="outline" onClick={() => setEditing(method)}>
                            {t('Change')}
                          </Button>
                          <Button
                            writes
                            type="button"
                            size="sm"
                            variant="ghost"
                            disabled={remove.isPending}
                            onClick={() => remove.mutate(method.id, { onError: (error) => setFormError(error.message) })}
                          >
                            {t('Remove')}
                          </Button>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {canManage && (
                <Button type="button" variant="outline" className="self-start" onClick={() => setEditing(null)}>
                  <PlusIcon />{' '}{t('Add a payment method')}
                </Button>
              )}
              <div className="field-grid sm:grid-cols-2">
                <FormField id={`${id}-enrollment`} label={t('Hours to pay to keep seats')} hint={t('Then the seats are released')}>
                  <Input
                    id={`${id}-enrollment`}
                    inputMode="numeric"
                    value={enrollmentHours}
                    disabled={!canManage}
                    aria-describedby={`${id}-enrollment-note`}
                    onChange={(event) => setEnrollmentHours(event.target.value)}
                  />
                </FormField>
                <FormField id={`${id}-order`} label={t('Hours to pay an order')} hint={t('Then it is cancelled')}>
                  <Input
                    id={`${id}-order`}
                    inputMode="numeric"
                    value={orderHours}
                    disabled={!canManage}
                    aria-describedby={`${id}-order-note`}
                    onChange={(event) => setOrderHours(event.target.value)}
                  />
                </FormField>
              </div>
              {canManage && (
                <Button writes type="button" className="self-start" disabled={!changed || save.isPending} onClick={handleSaveHours}>
                  {save.isPending ? t('Saving…') : t('Save the hours')}
                </Button>
              )}
            </div>
          </DialogView>
        </DialogContent>
      </Dialog>
      {editing !== undefined && <MethodDialog method={editing} onClose={() => setEditing(undefined)} />}
    </>
  )
}
