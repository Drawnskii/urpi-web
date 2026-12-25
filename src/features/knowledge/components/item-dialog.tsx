import { useId, useState } from 'react'

import { fieldErrorsFrom, isApiError } from '@/shared/api'
import { DialogView } from '@/shared/components/dialog-view'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Switch } from '@/shared/components/ui/switch'
import { Textarea } from '@/shared/components/ui/textarea'
import { t } from '@/shared/i18n'

import { checkItem, emptyItem, itemDraftOf, type ItemDraft, type ItemErrors } from '../model/item-form'
import {
  ITEM_CATEGORY_MAX_LENGTH,
  ITEM_DESCRIPTION_MAX_LENGTH,
  ITEM_NAME_MAX_LENGTH,
  ITEM_TYPE_LABELS,
  ITEM_UNIT_MAX_LENGTH,
  type CatalogItem,
  type CatalogItemType,
} from '../model/knowledge'
import { ItemOptionsField } from './item-options-field'

interface ItemDialogProps {
  type: CatalogItemType
  item?: CatalogItem // none: a new one
  categories: string[] // the ones in use, offered as the category is typed
  save: (draft: ItemDraft) => Promise<unknown> // rejects with the backend's error
  isPending: boolean
  onClose: () => void
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    message && (
      <p id={id} role="alert" className="text-body-sm text-destructive">
        {message}
      </p>
    )
  )
}

// A product's or a service's fields. Price, stock and availability are also edited in the row; the rest only here
export function ItemDialog({ type, item, categories, save, isPending, onClose }: ItemDialogProps) {
  const [draft, setDraft] = useState(() => (item ? itemDraftOf(item) : emptyItem(type)))
  const [errors, setErrors] = useState<ItemErrors>({})
  const [formError, setFormError] = useState<string>()
  const id = useId()
  const isService = type === 'SERVICE'
  const noun = ITEM_TYPE_LABELS[type].toLowerCase()
  const set = (values: Partial<ItemDraft>) => setDraft({ ...draft, ...values })
  const attributes = Object.entries(item?.attributes ?? {})

  async function handleSubmit() {
    const found = checkItem(draft)
    setErrors(found)
    setFormError(undefined)
    if (Object.keys(found).length > 0) return

    try {
      await save(draft)
      onClose()
    } catch (error) {
      if (!(error instanceof Error)) throw error
      if (isApiError(error) && error.isConflict) setErrors({ name: t('Another {noun} has this name', { noun }) })
      else if (isApiError(error) && error.isUnprocessable && error.issues.length > 0) setErrors(fieldErrorsFrom(error))
      else setFormError(error.message)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent>
        <DialogView
          title={item ? t('Change {name}', { name: item.name }) : t('Add a {noun}', { noun })}
          description={
            isService
              ? t('What you offer by appointment. It can be booked once it has a length.')
              : t('What you sell. The price and the stock are always read live, never from old text.')
          }
          onCancel={onClose}
          error={formError}
          submit={{ label: item ? t('Save changes') : t('Add'), pendingLabel: t('Saving…'), isPending, onSubmit: () => void handleSubmit() }}
        >
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <Label htmlFor={`${id}-name`}>{t('Name')}</Label>
              <Input
                id={`${id}-name`}
                value={draft.name}
                maxLength={ITEM_NAME_MAX_LENGTH}
                onChange={(event) => set({ name: event.target.value })}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? `${id}-name-error` : undefined}
              />
              <FieldError id={`${id}-name-error`} message={errors.name} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor={`${id}-category`}>{t('Category')}</Label>
              <Input
                id={`${id}-category`}
                list={`${id}-categories`}
                value={draft.category}
                maxLength={ITEM_CATEGORY_MAX_LENGTH}
                onChange={(event) => set({ category: event.target.value })}
                aria-invalid={Boolean(errors.category)}
              />
              <datalist id={`${id}-categories`}>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </datalist>
              <FieldError id={`${id}-category-error`} message={errors.category} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor={`${id}-description`}>{t('Description')}</Label>
              <Textarea
                id={`${id}-description`}
                rows={3}
                value={draft.description}
                maxLength={ITEM_DESCRIPTION_MAX_LENGTH}
                onChange={(event) => set({ description: event.target.value })}
                aria-invalid={Boolean(errors.description)}
              />
              <FieldError id={`${id}-description-error`} message={errors.description} />
            </div>
            <div className="flex flex-col gap-1">
              <div className="field-grid grid-cols-[1fr_5rem_1fr]">
                <div className="flex flex-col gap-1">
                  <Label htmlFor={`${id}-price`}>{t('Price')}</Label>
                  <Input
                    id={`${id}-price`}
                    inputMode="decimal"
                    placeholder={t('On request')}
                    value={draft.price}
                    onChange={(event) => set({ price: event.target.value })}
                    aria-invalid={Boolean(errors.price)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label htmlFor={`${id}-currency`}>{t('Currency')}</Label>
                  <Input
                    id={`${id}-currency`}
                    value={draft.currency}
                    maxLength={3}
                    onChange={(event) => set({ currency: event.target.value.toUpperCase() })}
                    aria-invalid={Boolean(errors.currency)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label htmlFor={`${id}-unit`}>{t('Sold by')}</Label>
                  <Input
                    id={`${id}-unit`}
                    placeholder={isService ? t('per hour') : t('per dozen')}
                    value={draft.unit}
                    maxLength={ITEM_UNIT_MAX_LENGTH}
                    onChange={(event) => set({ unit: event.target.value })}
                    aria-invalid={Boolean(errors.unit)}
                  />
                </div>
              </div>
              <FieldError id={`${id}-price-error`} message={errors.price ?? errors.currency ?? errors.unit} />
            </div>
            {isService ? (
              <div className="flex flex-col gap-1">
                <Label htmlFor={`${id}-duration`}>{t('Length, in minutes')}</Label>
                <Input
                  id={`${id}-duration`}
                  inputMode="numeric"
                  value={draft.duration}
                  onChange={(event) => set({ duration: event.target.value })}
                  aria-invalid={Boolean(errors.duration)}
                />
                <FieldError id={`${id}-duration-error`} message={errors.duration} />
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                <Label htmlFor={`${id}-stock`}>{t('In stock')}</Label>
                <Input
                  id={`${id}-stock`}
                  inputMode="numeric"
                  placeholder={t('Not counted')}
                  value={draft.stock}
                  onChange={(event) => set({ stock: event.target.value })}
                  aria-invalid={Boolean(errors.stock)}
                />
                <FieldError id={`${id}-stock-error`} message={errors.stock} />
              </div>
            )}
            {!isService && (
              <ItemOptionsField options={draft.options} onChange={(options) => set({ options })} error={errors.options} />
            )}
            <div className="flex items-center gap-2">
              <Switch
                id={`${id}-available`}
                checked={draft.is_available}
                onCheckedChange={(is_available) => set({ is_available })}
              />
              <Label htmlFor={`${id}-available`}>{t('Available')}</Label>
            </div>
            {attributes.length > 0 && (
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-body-sm">
                <dt className="col-span-2 text-muted-foreground">{t('Details read from your documents')}</dt>
                {attributes.map(([name, value]) => (
                  <div key={name} className="contents">
                    <dt className="font-medium">{name}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
