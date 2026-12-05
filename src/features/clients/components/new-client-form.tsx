import { useState, type SubmitEvent } from 'react'

import { isApiError } from '@/shared/api'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'

import { useAddClient } from '../api/client-mutations'
import { CLIENT_NAME_MAX_LENGTH, isE164, type Client } from '../model/client'

interface NewClientFormProps {
  onAdded: (client: Client) => void
  onCancel: () => void
  cancelLabel?: string
}

type FieldErrors = Partial<Record<'phone_number' | 'first_name' | 'last_name', string>>

// A prospect the business found outside WhatsApp: their number, and their name if it knows it
export function NewClientForm({ onAdded, onCancel, cancelLabel = 'Back to the search' }: NewClientFormProps) {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string>()
  const addClient = useAddClient()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(undefined)
    const found: FieldErrors = {}
    const number = phoneNumber.replace(/[\s().-]/g, '') // typed as people write it: +593 (99) 123-4567
    if (!isE164(number)) found.phone_number = 'With the country code, like +593 99 123 4567'
    if (firstName.trim().length > CLIENT_NAME_MAX_LENGTH) found.first_name = `${CLIENT_NAME_MAX_LENGTH} characters at most`
    if (lastName.trim().length > CLIENT_NAME_MAX_LENGTH) found.last_name = `${CLIENT_NAME_MAX_LENGTH} characters at most`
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
            setErrors({ phone_number: "That number is a client's already: search for them" })
          } else {
            setFormError(error.message)
          }
        },
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 p-3">
      <p className="text-body-sm text-muted-foreground">
        A prospect you found outside WhatsApp. They have no chat until they write to you.
      </p>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="new-client-phone">WhatsApp number</Label>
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
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="new-client-first-name">First name</Label>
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
          <Label htmlFor="new-client-last-name">Last name</Label>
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
      {formError && (
        <p role="alert" className="text-body-sm text-destructive">
          {formError}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button type="submit" size="sm" disabled={addClient.isPending}>
          {addClient.isPending ? 'Adding…' : 'Add prospect'}
        </Button>
      </div>
    </form>
  )
}
