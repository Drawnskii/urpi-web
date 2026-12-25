import { useSuspenseQuery } from '@tanstack/react-query'
import { useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { toast } from 'sonner'

import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { t } from '@/shared/i18n'

import { useChangeBusinessDetails, useSetBusinessLogo } from '../api/tenant-mutations'
import { tenantQueries } from '../api/tenant-queries'
import { checkBusinessDetails, COUNTRIES, TENANT_NAME_MAX_LENGTH, type BusinessDetailsInput } from '../model/tenant'

const TIME_ZONES = Intl.supportedValuesOf('timeZone')

// The business's logo, name, time zone and country
export function BusinessDetailsForm() {
  const { data: details } = useSuspenseQuery(tenantQueries.details())
  const [draft, setDraft] = useState<BusinessDetailsInput>({ name: details.name, timezone: details.timezone, country: details.country })
  const [errors, setErrors] = useState<Partial<BusinessDetailsInput>>({})
  const change = useChangeBusinessDetails()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = checkBusinessDetails(draft)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    change.mutate(draft, {
      onSuccess: () => toast.success(t('Saved')),
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <Logo logo={details.logo} />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col items-start gap-3">
        <div className="grid w-full gap-3 sm:grid-cols-2">
          <FormField id="business-name" label={t('Name')} error={errors.name}>
            <Input
              id="business-name"
              value={draft.name}
              maxLength={TENANT_NAME_MAX_LENGTH}
              aria-invalid={Boolean(errors.name)}
              aria-describedby="business-name-note"
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            />
          </FormField>
          <FormField
            id="business-timezone"
            label={t('Time zone')}
            hint={t('Opening hours and appointments are read in it.')}
            error={errors.timezone}
          >
            <Input
              id="business-timezone"
              value={draft.timezone}
              list="time-zones"
              aria-invalid={Boolean(errors.timezone)}
              aria-describedby="business-timezone-note"
              onChange={(event) => setDraft({ ...draft, timezone: event.target.value })}
            />
            <datalist id="time-zones">
              {TIME_ZONES.map((zone) => (
                <option key={zone} value={zone} aria-label={zone} />
              ))}
            </datalist>
          </FormField>
          <LabelledSelect
            id="business-country"
            label={t('Country')}
            value={draft.country}
            options={COUNTRIES}
            onChange={(country) => setDraft({ ...draft, country })}
            className="w-full"
          />
        </div>
        <Button type="submit" disabled={change.isPending}>
          {change.isPending ? t('Saving…') : t('Save')}
        </Button>
      </form>
    </div>
  )
}

function Logo({ logo }: { logo: string | null }) {
  const set = useSetBusinessLogo()
  const input = useRef<HTMLInputElement>(null)

  function save(file: File | null) {
    set.mutate(file, { onError: (error) => toast.error(error.message) })
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // picking the same file again counts
    if (file) save(file)
  }

  return (
    <div className="flex items-center gap-3">
      {logo ? (
        <img src={logo} alt={t('Logo')} className="size-16 rounded-lg border object-contain" />
      ) : (
        <span className="flex size-16 items-center justify-center rounded-lg border border-dashed text-caption text-muted-foreground">
          {t('No logo')}
        </span>
      )}
      <input
        ref={input}
        type="file"
        aria-label={t('Logo file')}
        accept="image/png,image/jpeg"
        className="hidden"
        onChange={handleChange}
      />
      <Button type="button" variant="outline" writes disabled={set.isPending} onClick={() => input.current?.click()}>
        {set.isPending ? t('Saving…') : logo ? t('Change logo') : t('Upload logo')}
      </Button>
      {logo && (
        <Button type="button" variant="ghost" writes disabled={set.isPending} onClick={() => save(null)}>
          {t('Remove')}
        </Button>
      )}
    </div>
  )
}
