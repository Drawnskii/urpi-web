import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

import { BUSINESS_TYPES, type BusinessType } from '../model/business'
import { BusinessIcon } from './business-icon'

interface BusinessTypePickerProps {
  value: BusinessType | null // null: none picked yet
  onChange: (value: BusinessType) => void
  disabled?: boolean
  error?: string
}

// One card per kind of business, over native radios: the arrow keys move between them
export function BusinessTypePicker({ value, onChange, disabled, error }: BusinessTypePickerProps) {
  return (
    <fieldset
      aria-label={t('Type of business')} // no visible legend: screen readers still get the group's name
      disabled={disabled}
      aria-describedby={error ? 'business-type-error' : undefined}
      className="flex flex-col gap-2"
    >
      {BUSINESS_TYPES.map((type) => (
        <label
          key={type.value}
          className={cn(
            // font-serif: card text reads like the rest of the page, not like a field's label
            'grid cursor-pointer grid-cols-[auto_1fr] items-center gap-x-3 rounded-lg border p-3 font-serif has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
            disabled && 'cursor-default opacity-60',
          )}
        >
          <input
            type="radio"
            name="business-type"
            value={type.value}
            checked={value === type.value}
            onChange={() => onChange(type.value)}
            className="sr-only"
          />
          <BusinessIcon kind={type.value} className="row-span-2" />
          <span className="font-sans text-body font-medium">{type.label}</span>
          <span className="text-body-sm text-muted-foreground">{type.examples}</span>
        </label>
      ))}
      {error && (
        <p id="business-type-error" role="alert" className="text-body-sm text-destructive">{error}</p>
      )}
    </fieldset>
  )
}
