import { useId } from 'react'

import { DatePicker } from '@/shared/components/date-picker'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { t } from '@/shared/i18n'

import { useMembers } from '../hooks/use-members'
import { DEAL_TITLE_MAX_LENGTH } from '../model/deal'
import type { DealDraft, DealDraftErrors } from '../model/deal-form'

interface DealDetailsFieldsProps {
  draft: DealDraft
  errors: DealDraftErrors
  onChange: (draft: DealDraft) => void
}

const NOBODY = 'nobody' // a Select's item can't be ''

// The fields of a deal a member edits, in the drawer and the add dialog
export function DealDetailsFields({ draft, errors, onChange }: DealDetailsFieldsProps) {
  const id = useId()
  const { members, fullName } = useMembers()
  const ownerIds = members.map((member) => member.member_id)
  // An owner since removed from the business stays the deal's until another is picked
  if (draft.owner_member_id && !ownerIds.includes(draft.owner_member_id)) ownerIds.push(draft.owner_member_id)

  function set<K extends keyof DealDraft>(field: K, value: DealDraft[K]) {
    onChange({ ...draft, [field]: value })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-title`}>{t('Title')}</Label>
        <Input
          id={`${id}-title`}
          value={draft.title}
          maxLength={DEAL_TITLE_MAX_LENGTH}
          onChange={(event) => set('title', event.target.value)}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? `${id}-title-error` : undefined}
        />
        {errors.title && (
          <p id={`${id}-title-error`} className="text-body-sm text-destructive">
            {errors.title}
          </p>
        )}
      </div>
      <div className="field-grid grid-cols-[1fr_6rem]">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-value`}>{t('Value')}</Label>
          <Input
            id={`${id}-value`}
            inputMode="decimal"
            placeholder="0.00"
            value={draft.value}
            onChange={(event) => set('value', event.target.value)}
            aria-invalid={Boolean(errors.value)}
            aria-describedby={errors.value ? `${id}-value-error` : undefined}
          />
          {errors.value && (
            <p id={`${id}-value-error`} className="text-body-sm text-destructive">
              {errors.value}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-currency`}>{t('Currency')}</Label>
          <Input
            id={`${id}-currency`}
            maxLength={3}
            value={draft.currency}
            onChange={(event) => set('currency', event.target.value.toUpperCase())}
            aria-invalid={Boolean(errors.currency)}
          />
        </div>
      </div>
      {errors.currency && <p className="-mt-2 text-body-sm text-destructive">{errors.currency}</p>}
      <div className="field-grid grid-cols-2 max-sm:grid-cols-1">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-owner`}>{t('Owner')}</Label>
          <Select
            value={draft.owner_member_id || NOBODY}
            onValueChange={(owner) => set('owner_member_id', owner === NOBODY ? '' : owner)}
          >
            <SelectTrigger id={`${id}-owner`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NOBODY}>{t('Nobody yet')}</SelectItem>
              {ownerIds.map((memberId) => (
                <SelectItem key={memberId} value={memberId}>
                  {fullName(memberId)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-close`}>{t('Expected close date')}</Label>
          <DatePicker
            id={`${id}-close`}
            value={draft.expected_close_date}
            onChange={(day) => set('expected_close_date', day)}
            clearable
          />
        </div>
      </div>
    </div>
  )
}
