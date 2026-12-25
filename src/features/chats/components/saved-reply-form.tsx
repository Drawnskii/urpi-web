import type { UseMutationResult } from '@tanstack/react-query'
import { useId, useState, type SubmitEvent } from 'react'

import { fieldErrorsFrom, isApiError } from '@/shared/api'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import { t } from '@/shared/i18n'

import {
  checkSavedReply,
  SAVED_REPLY_MAX_LENGTH,
  SHORTCUT_MAX_LENGTH,
  toShortcut,
  type SavedReply,
  type SavedReplyErrors,
  type SavedReplyInput,
} from '../model/saved-reply'

interface SavedReplyFormProps {
  initial: SavedReplyInput
  saveReply: UseMutationResult<SavedReply, Error, SavedReplyInput>
  submitLabel: string
  onSaved?: () => void // none: the fields go back to initial, for the next one
  onCancel?: () => void
}

// A saved reply's fields, for a new one and for a change
export function SavedReplyForm({ initial, saveReply, submitLabel, onSaved, onCancel }: SavedReplyFormProps) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<SavedReplyErrors>({})
  const [formError, setFormError] = useState<string>()
  const id = useId()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = checkSavedReply(values)
    setErrors(found)
    setFormError(undefined)
    if (Object.keys(found).length > 0) return

    saveReply.mutate(values, {
      onSuccess: onSaved ?? (() => setValues(initial)),
      onError: (error) => {
        if (isApiError(error) && error.isConflict) setErrors({ shortcut: error.message }) // the shortcut is taken
        else if (isApiError(error) && error.isUnprocessable && error.issues.length > 0) setErrors(fieldErrorsFrom(error))
        else setFormError(error.message)
      },
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <Label htmlFor={`${id}-shortcut`}>{t('Shortcut')}</Label>
        <Input
          id={`${id}-shortcut`}
          value={values.shortcut}
          onChange={(event) => setValues((current) => ({ ...current, shortcut: toShortcut(event.target.value) }))}
          placeholder={t('prices')}
          maxLength={SHORTCUT_MAX_LENGTH}
          aria-invalid={Boolean(errors.shortcut)}
          aria-describedby={`${id}-shortcut-note`}
        />
        {errors.shortcut ? (
          <p id={`${id}-shortcut-note`} role="alert" className="text-body-sm text-destructive">
            {errors.shortcut}
          </p>
        ) : (
          <p id={`${id}-shortcut-note`} className="text-body-sm text-muted-foreground">
            {t('One word. In a chat, type / and then this.')}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor={`${id}-content`}>{t('Message')}</Label>
        <Textarea
          id={`${id}-content`}
          value={values.content}
          onChange={(event) => setValues((current) => ({ ...current, content: event.target.value }))}
          placeholder={t('Our cakes start at $15. Which size are you thinking of?')}
          maxLength={SAVED_REPLY_MAX_LENGTH}
          className="max-h-60"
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
        <Button type="submit" disabled={saveReply.isPending}>
          {saveReply.isPending ? t('Saving…') : submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" disabled={saveReply.isPending} onClick={onCancel}>
            {t('Cancel')}
          </Button>
        )}
      </div>
    </form>
  )
}
