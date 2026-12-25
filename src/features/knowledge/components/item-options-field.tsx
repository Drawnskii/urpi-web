import { PlusIcon, XIcon } from 'lucide-react'

import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { t } from '@/shared/i18n'

import { ITEM_OPTION_NAME_MAX_LENGTH, ITEM_OPTIONS_MAX, type ItemOption } from '../model/knowledge'

interface ItemOptionsFieldProps {
  options: ItemOption[]
  onChange: (options: ItemOption[]) => void
  error?: string
}

// A product's choices, a row each: the group it belongs to, its name and what it adds to the price. An order takes one
// of each group
export function ItemOptionsField({ options, onChange, error }: ItemOptionsFieldProps) {
  function set(index: number, values: Partial<ItemOption>) {
    onChange(options.map((option, at) => (at === index ? { ...option, ...values } : option)))
  }

  return (
    <fieldset className="flex flex-col gap-2" aria-describedby="item-options-note">
      <legend className="mb-1">{t('Options')}</legend>
      <p
        id="item-options-note"
        role={error ? 'alert' : undefined}
        className={error ? 'text-body-sm text-destructive' : 'text-body-sm text-muted-foreground'}
      >
        {error ?? t('Sizes, flavors… An order takes one of each group; the price is what it adds, 0 for nothing.')}
      </p>
      <ul>
        {options.map((option, index) => (
          // The rows have no id of their own: typing in one must not remount it
          <li key={index} className="grid grid-cols-[1fr_1fr_5rem_auto] gap-2">
            <Input
              aria-label={t('Group of option {number}', { number: index + 1 })}
              placeholder={t('Size')}
              value={option.group}
              maxLength={ITEM_OPTION_NAME_MAX_LENGTH}
              onChange={(event) => set(index, { group: event.target.value })}
            />
            <Input
              aria-label={t('Name of option {number}', { number: index + 1 })}
              placeholder={t('Large')}
              value={option.name}
              maxLength={ITEM_OPTION_NAME_MAX_LENGTH}
              onChange={(event) => set(index, { name: event.target.value })}
            />
            <Input
              aria-label={t('Extra price of option {number}', { number: index + 1 })}
              inputMode="decimal"
              placeholder="0"
              value={option.price}
              onChange={(event) => set(index, { price: event.target.value })}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t('Remove option {number}', { number: index + 1 })}
              onClick={() => onChange(options.filter((_, at) => at !== index))}
            >
              <XIcon aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ul>
      {options.length < ITEM_OPTIONS_MAX && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          // A new row continues the last one's group: most are typed one group at a time
          onClick={() => onChange([...options, { group: options.at(-1)?.group ?? '', name: '', price: '' }])}
        >
          <PlusIcon aria-hidden="true" />
          {t('Add an option')}
        </Button>
      )}
    </fieldset>
  )
}
