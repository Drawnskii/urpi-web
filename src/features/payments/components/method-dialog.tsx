import { useId, useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Switch } from '@/shared/components/ui/switch'
import { Textarea } from '@/shared/components/ui/textarea'
import { t } from '@/shared/i18n'

import { useAddMethod, useChangeMethod } from '../api/payments-mutations'
import {
  FIELDS_OF_KIND,
  methodDraftOf,
  toMethodInput,
  validateMethod,
  type MethodDraft,
} from '../model/method-form'
import { METHOD_KIND_LABELS, METHOD_LABEL_MAX_LENGTH, type PaymentMethod } from '../model/payments'

interface MethodDialogProps {
  method: PaymentMethod | null // null: a new one
  onClose: () => void
}

const FIELD_LABELS: Partial<Record<keyof MethodDraft, string>> = {
  bank: t('Bank'),
  account_type: t('Account type'),
  account_number: t('Account number'),
  holder_name: t('Holder'),
  holder_id: t('Holder’s ID (cédula or RUC)'),
  link: t('Link or QR address'),
  notes: t('What the client should do (optional)'),
}

// A way the business is paid, with what a client needs to pay it: the agent copies it to them exactly as written
export function MethodDialog({ method, onClose }: MethodDialogProps) {
  const id = useId()
  const [draft, setDraft] = useState(methodDraftOf(method))
  const [formError, setFormError] = useState<string>()
  const add = useAddMethod()
  const change = useChangeMethod()
  const isPending = add.isPending || change.isPending

  function set<K extends keyof MethodDraft>(field: K, value: MethodDraft[K]) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function handleSubmit() {
    const problem = validateMethod(draft)
    if (problem) return setFormError(problem)
    setFormError(undefined)
    const options = { onSuccess: onClose, onError: (error: Error) => setFormError(error.message) }
    const input = toMethodInput(draft)
    if (method) change.mutate({ methodId: method.id, ...input, is_active: draft.is_active }, options)
    else add.mutate(input, options)
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogView
          title={method ? t('Change the payment method') : t('Add a payment method')}
          description={t('Clients are told to pay to what you write here: check every number.')}
          onCancel={onClose}
          error={formError}
          submit={{ label: method ? t('Save') : t('Add'), pendingLabel: t('Saving…'), isPending, onSubmit: handleSubmit }}
        >
          <div className="flex flex-col gap-3">
            <LabelledSelect
              id={`${id}-kind`}
              label={t('Kind')}
              value={draft.kind}
              options={METHOD_KIND_LABELS}
              className="w-full"
              onChange={(value) => set('kind', value)}
            />
            <FormField id={`${id}-label`} label={t('Name')} hint={t('How you call it: Banco Pichincha, DeUna, Efectivo')}>
              <Input
                id={`${id}-label`}
                value={draft.label}
                maxLength={METHOD_LABEL_MAX_LENGTH}
                aria-describedby={`${id}-label-note`}
                onChange={(event) => set('label', event.target.value)}
              />
            </FormField>
            {FIELDS_OF_KIND[draft.kind].map((field) => (
              <FormField key={field} id={`${id}-${field}`} label={FIELD_LABELS[field] ?? field}>
                {field === 'notes' ? (
                  <Textarea
                    id={`${id}-${field}`}
                    value={draft[field]}
                    maxLength={500}
                    onChange={(event) => set(field, event.target.value)}
                  />
                ) : (
                  <Input id={`${id}-${field}`} value={String(draft[field])} onChange={(event) => set(field, event.target.value)} />
                )}
              </FormField>
            ))}
            {method && (
              <div className="flex items-center gap-2">
                <Switch id={`${id}-active`} checked={draft.is_active} onCheckedChange={(on) => set('is_active', on)} />
                <label htmlFor={`${id}-active`} className="text-body-sm">
                  {t('Offered to clients')}
                </label>
              </div>
            )}
          </div>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
