import { useState, type ChangeEvent, type SubmitEvent } from 'react'

import { fieldErrorsFrom, isApiError } from '@/shared/api'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { t } from '@/shared/i18n'

import { useAddTenant } from '../api/tenant-mutations'
import type { BusinessType } from '../model/business'
import { COUNTRIES, DEFAULT_COUNTRY, TENANT_NAME_MAX_LENGTH, type UserTenant } from '../model/tenant'
import { BusinessTypePicker } from './business-type-picker'

interface AddTenantFormProps {
  onAdded: (tenant: UserTenant) => void
}

function validateName(name: string) {
  if (!name.trim()) return t('Required')
  if (name.trim().length > TENANT_NAME_MAX_LENGTH) return t('{TENANT_NAME_MAX_LENGTH} characters at most', { TENANT_NAME_MAX_LENGTH })
  return undefined
}

// Self-serve: the business's name, country and kind; its time zone is the browser's. The user becomes its owner
export function AddTenantForm({ onAdded }: AddTenantFormProps) {
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState<string>()
  const [country, setCountry] = useState(DEFAULT_COUNTRY)
  const [businessType, setBusinessType] = useState<BusinessType | null>(null)
  const [typeError, setTypeError] = useState<string>()
  const [formError, setFormError] = useState<string>()
  const addTenant = useAddTenant()

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value)
  }

  function handleTypeChange(value: BusinessType) {
    setBusinessType(value)
    setTypeError(undefined)
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validateName(name)
    setNameError(found)
    setTypeError(businessType ? undefined : t('Pick one'))
    setFormError(undefined)
    if (found || !businessType) return

    addTenant.mutate(
      { name: name.trim(), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, country, business_type: businessType },
      {
        onSuccess: onAdded,
        onError: (error) => {
          // 409 TenantLimitReachedError: the backend says how many a user may own
          if (isApiError(error) && error.isConflict) setFormError(error.message)
          else if (isApiError(error) && error.isUnprocessable && fieldErrorsFrom(error).name) setNameError(fieldErrorsFrom(error).name)
          else setFormError(t('Something went wrong. Try again.'))
        },
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Label htmlFor="business-name">{t('Business name')}</Label>
        <Input
          id="business-name"
          value={name}
          onChange={handleNameChange}
          maxLength={TENANT_NAME_MAX_LENGTH}
          autoComplete="organization"
          required
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? 'business-name-error' : undefined}
        />
        {nameError && (
          <p id="business-name-error" role="alert" className="text-body-sm text-destructive">{nameError}</p>
        )}
      </div>
      <LabelledSelect id="business-country" label={t('Country')} value={country} options={COUNTRIES} onChange={setCountry} className="w-full" />
      <BusinessTypePicker value={businessType} onChange={handleTypeChange} error={typeError} />
      {formError && <p role="alert" className="text-body-sm text-destructive">{formError}</p>}
      <Button type="submit" className="self-start" disabled={addTenant.isPending}>
        {addTenant.isPending ? t('Creating…') : t('Create')}
      </Button>
    </form>
  )
}
