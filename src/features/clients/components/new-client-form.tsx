import { useState } from 'react'

import { isApiError } from '@/shared/api'
import { DialogView } from '@/shared/components/dialog-view'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { t } from '@/shared/i18n'

import { useAddClient } from '../api/client-mutations'
import { CLIENT_NAME_MAX_LENGTH, isE164, type Client } from '../model/client'

interface NewClientFormProps {
  onAdded: (client: Client) => void
  onCancel: () => void
  onBack?: () => void // opened from another dialog's view: the way back to it
}

type FieldErrors = Partial<Record<'phone_number' | 'first_name' | 'last_name', string>>

// A dialog's view to add a prospect the business found outside WhatsApp: their number, and their name if it knows it
export function NewClientForm({ onAdded, onCancel, onBack }: NewClientFormProps) {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string>()
  const addClient = useAddClient()

  function handleSubmit() {
    setFormError(undefined)
    const found: FieldErrors = {}
    const number = phoneNumber.replace(/[\s().-]/g, '') // typed as people write it: +593 (99) 123-4567
    if (!isE164(number)) found.phone_number = t('With the country code, like +593 99 123 4567')
    if (firstName.trim().length > CLIENT_NAME_MAX_LENGTH) found.first_name = t('{CLIENT_NAME_MAX_LENGTH} characters at most', { CLIENT_NAME_MAX_LENGTH })
    if (lastName.trim().length > CLIENT_NAME_MAX_LENGTH) found.last_name = t('{CLIENT_NAME_MAX_LENGTH} characters at most', { CLIENT_NAME_MAX_LENGTH })
    setErrors(found)
    if (Object.keys(found).length > 0) return

    addClient.mutate(
      {
        phone_number: number,
        ...(firstName.trim() && { first_name: firstName.trim() }),
        ...(lastName.trim() && { last_name: lastName.trim() }),
      },
      {
        onSuccess: onAdded,
        onError: (error) => {
          if (isApiError(error) && error.isConflict) {
            setErrors({ phone_number: t('That number is a client\'s already: search for them') })
          } else {
            setFormError(error.message)
          }
        },
      },
    )
  }

  return (
    <DialogView
      title={t('Add a client')}
      description={t('A prospect you found outside WhatsApp. They have no chat until they write to you.')}
      onBack={onBack}
      onCancel={onCancel}
      error={formError}
      submit={{ label: t('Add client'), pendingLabel: t('Adding…'), isPending: addClient.isPending, onSubmit: handleSubmit }}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="new-client-phone">{t('WhatsApp number')}</Label>
          <Input
            id="new-client-phone"
            type="tel"
            autoComplete="off"
            placeholder="+593 99 123 4567"
            value={phoneNumber}
            onChange={(event) => setPhoneNumber(event.target.value)}
            aria-invalid={Boolean(errors.phone_number)}
            aria-describedby={errors.phone_number ? 'new-client-phone-error' : undefined}
          />
          {errors.phone_number && (
            <p id="new-client-phone-error" className="text-body-sm text-destructive">
              {errors.phone_number}
            </p>
          )}
        </div>
        <div className="field-grid grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-client-first-name">{t('First name')}</Label>
            <Input
              id="new-client-first-name"
              autoComplete="off"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              aria-invalid={Boolean(errors.first_name)}
            />
            {errors.first_name && <p className="text-body-sm text-destructive">{errors.first_name}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-client-last-name">{t('Last name')}</Label>
            <Input
              id="new-client-last-name"
              autoComplete="off"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              aria-invalid={Boolean(errors.last_name)}
            />
            {errors.last_name && <p className="text-body-sm text-destructive">{errors.last_name}</p>}
          </div>
        </div>
      </div>
    </DialogView>
  )
}
