import { useId, useState, type SubmitEvent } from 'react'

import { fieldErrorsFrom, isApiError } from '@/shared/api'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Textarea } from '@/shared/components/ui/textarea'
import { t } from '@/shared/i18n'

import { checkEntry, type EntryErrors } from '../model/entry-form'
import {
  ENTRY_CONTENT_MAX_LENGTH,
  ENTRY_KIND_LABELS,
  ENTRY_TOPIC_MAX_LENGTH,
  type AddEntryInput,
  type EntryKind,
} from '../model/knowledge'

interface EntryFormProps {
  initial: AddEntryInput
  save: (input: AddEntryInput) => Promise<unknown> // rejects with the backend's error
  isPending: boolean
  submitLabel: string
  onSaved: () => void
  onCancel: () => void
}

// A question, a policy or a piece of the story: its kind, its topic (one each) and what the agent says about it
export function EntryForm({ initial, save, isPending, submitLabel, onSaved, onCancel }: EntryFormProps) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<EntryErrors>({})
  const [formError, setFormError] = useState<string>()
  const id = useId()

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = checkEntry(values)
    setErrors(found)
    setFormError(undefined)
    if (Object.keys(found).length > 0) return

    try {
      await save(values)
      onSaved()
    } catch (error) {
      if (!(error instanceof Error)) throw error
      if (isApiError(error) && error.isConflict) setErrors({ topic: t('Another entry has this topic') })
      else if (isApiError(error) && error.isUnprocessable && error.issues.length > 0) setErrors(fieldErrorsFrom(error))
      else setFormError(error.message)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <Label htmlFor={`${id}-kind`}>{t('Kind')}</Label>
        <Select value={values.kind} onValueChange={(kind) => setValues({ ...values, kind: kind as EntryKind })}>
          <SelectTrigger id={`${id}-kind`} className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(ENTRY_KIND_LABELS).map(([kind, label]) => (
              <SelectItem key={kind} value={kind}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor={`${id}-topic`}>{t('Topic')}</Label>
        <Input
          id={`${id}-topic`}
          value={values.topic}
          maxLength={ENTRY_TOPIC_MAX_LENGTH}
          placeholder={t('Do you deliver?')}
          onChange={(event) => setValues({ ...values, topic: event.target.value })}
          aria-invalid={Boolean(errors.topic)}
          aria-describedby={errors.topic ? `${id}-topic-error` : undefined}
        />
        {errors.topic && (
          <p id={`${id}-topic-error`} role="alert" className="text-body-sm text-destructive">
            {errors.topic}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor={`${id}-content`}>{t('What the agent says')}</Label>
        <Textarea
          id={`${id}-content`}
          value={values.content}
          rows={4}
          maxLength={ENTRY_CONTENT_MAX_LENGTH}
          onChange={(event) => setValues({ ...values, content: event.target.value })}
          aria-invalid={Boolean(errors.content)}
          aria-describedby={errors.content ? `${id}-content-error` : undefined}
        />
        {errors.content && (
          <p id={`${id}-content-error`} role="alert" className="text-body-sm text-destructive">
            {errors.content}
          </p>
        )}
      </div>
      {formError && (
        <p role="alert" className="text-body-sm text-destructive">
          {formError}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? t('Saving…') : submitLabel}
        </Button>
        <Button type="button" variant="ghost" disabled={isPending} onClick={onCancel}>
          {t('Cancel')}
        </Button>
      </div>
    </form>
  )
}
