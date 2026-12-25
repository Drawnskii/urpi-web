import { Link } from '@tanstack/react-router'
import { useState, type ChangeEvent, type SubmitEvent } from 'react'

import { useCurrentTenant } from '@/features/tenants'
import { fieldErrorsFrom, isApiError } from '@/shared/api'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Textarea } from '@/shared/components/ui/textarea'
import { t, tx } from '@/shared/i18n'

import { useCreateMessageTemplate } from '../api/message-template-mutations'
import {
  checkTemplateDraft,
  hasDraftErrors,
  previewTemplate,
  templateVariables,
  toCreateInput,
  toTemplateName,
  starterTemplates,
  TEMPLATE_BODY_MAX_LENGTH,
  type CreateMessageTemplateInput,
  type MessageTemplateCategory,
  type TemplateDraftErrors,
} from '../model/message-template'
import { VariableFields } from './variable-fields'

const CATEGORIES: { value: MessageTemplateCategory; label: string }[] = [
  { value: 'UTILITY', label: t('Utility: about a booking or order') },
  { value: 'MARKETING', label: t('Marketing: promotions') },
]

const LANGUAGES = [
  { value: 'es', label: t('Spanish') },
  { value: 'es_MX', label: t('Spanish (Mexico)') },
  { value: 'en_US', label: t('English (US)') },
  { value: 'pt_BR', label: t('Portuguese (Brazil)') },
]

const emptyForm: CreateMessageTemplateInput = { name: '', language: 'es', category: 'UTILITY', body: '', examples: {} }

// The backend found the tenant without a connected number: the fix is on the home page
const NO_NUMBER_ERROR = 'TenantWhatsAppAccountNotFoundError'

export function TemplateForm() {
  const [values, setValues] = useState<CreateMessageTemplateInput>(emptyForm)
  const [errors, setErrors] = useState<TemplateDraftErrors>({})
  const [formError, setFormError] = useState<string>()
  const [hasNoNumber, setHasNoNumber] = useState(false)
  const createTemplate = useCreateMessageTemplate()
  const modules = useCurrentTenant()?.modules ?? [] // which starters to offer

  // One example input per variable, as the tenant types the body
  const variables = templateVariables(values.body)

  function handleBodyChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setValues((current) => ({ ...current, body: event.target.value }))
  }

  function handleExampleChange(variable: string, value: string) {
    setValues((current) => ({ ...current, examples: { ...current.examples, [variable]: value } }))
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = checkTemplateDraft(values)
    setErrors(found)
    setFormError(undefined)
    setHasNoNumber(false)
    if (hasDraftErrors(found)) return

    createTemplate.mutate(toCreateInput(values), {
      onSuccess: () => setValues(emptyForm),
      onError: (error) => {
        if (isApiError(error) && error.code === NO_NUMBER_ERROR) setHasNoNumber(true)
        else if (isApiError(error) && error.isConflict) setErrors({ name: t('You already have a template with that name and language') })
        else if (isApiError(error) && error.isUnprocessable && error.issues.length > 0) setErrors(fieldErrorsFrom(error))
        // 502: Meta refused or failed; its reason is the message. 422 InvalidMessageTemplateError too
        else if (isApiError(error) && error.isBadGateway) setFormError(t('Meta refused it: {message}', { message: error.message }))
        else setFormError(error.message)
      },
    })
  }

  // A starter fills the whole form; the tenant edits it before sending
  function startFrom(draft: CreateMessageTemplateInput) {
    setValues(draft)
    setErrors({})
    setFormError(undefined)
    setHasNoNumber(false)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-body-sm text-muted-foreground">{t('Start from:')}</span>
        {starterTemplates(modules).map(({ label, draft }) => (
          <Button key={draft.name} type="button" variant="outline" size="sm" onClick={() => startFrom(draft)}>
            {label}
          </Button>
        ))}
      </div>

      <div className="flex flex-col gap-1">
        <Label htmlFor="template-name">{t('Name')}</Label>
        <Input
          id="template-name"
          value={values.name}
          onChange={(event) => setValues((current) => ({ ...current, name: toTemplateName(event.target.value) }))}
          placeholder={t('booking_confirmation')}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'template-name-error' : 'template-name-hint'}
        />
        {errors.name ? (
          <p id="template-name-error" role="alert" className="text-body-sm text-destructive">{errors.name}</p>
        ) : (
          <p id="template-name-hint" className="text-body-sm text-muted-foreground">{t('Lowercase letters, digits and _. Spaces become _.')}</p>
        )}
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="flex min-w-48 flex-1 flex-col gap-1">
          <Label htmlFor="template-category">{t('Category')}</Label>
          <Select
            value={values.category}
            onValueChange={(category) =>
              setValues((current) => ({ ...current, category: category as MessageTemplateCategory }))
            }
          >
            <SelectTrigger id="template-category" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((category) => (
                <SelectItem key={category.value} value={category.value}>
                  {category.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex min-w-48 flex-1 flex-col gap-1">
          <Label htmlFor="template-language">{t('Language')}</Label>
          <Select
            value={values.language}
            onValueChange={(language) => setValues((current) => ({ ...current, language }))}
          >
            <SelectTrigger id="template-language" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((language) => (
                <SelectItem key={language.value} value={language.value}>
                  {language.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <Label htmlFor="template-body">{t('Message')}</Label>
        <Textarea
          id="template-body"
          value={values.body}
          onChange={handleBodyChange}
          placeholder={t('Hi {{client_name}}, your booking is confirmed.')}
          maxLength={TEMPLATE_BODY_MAX_LENGTH}
          aria-invalid={Boolean(errors.body)}
          aria-describedby={errors.body ? 'template-body-error' : 'template-body-hint'}
        />
        {errors.body ? (
          <p id="template-body-error" role="alert" className="text-body-sm text-destructive">{errors.body}</p>
        ) : (
          <p id="template-body-hint" className="text-body-sm text-muted-foreground">
            {tx('Write variables as {example}: lowercase and _. Not at the very start or end.', { example: '{{client_name}}' })}
          </p>
        )}
      </div>

      {variables.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend>{t('Examples for Meta\'s review')}</legend>
          <VariableFields
            idPrefix="template-example"
            variables={variables}
            values={values.examples}
            errors={errors.examples}
            onChange={handleExampleChange}
          />

        </fieldset>
      )}

      {values.body.trim() && (
        <div className="flex flex-col gap-1">
          <span className="text-label font-mono">{t('Preview')}</span>
          <p className="whitespace-pre-wrap">{previewTemplate(values.body.trim(), values.examples)}</p>
        </div>
      )}

      {hasNoNumber && (
        <p role="alert" className="text-body-sm text-destructive">
          {t('Connect a WhatsApp number first: templates belong to it.')} <Link to="/whatsapp">{t('Connect a number')}</Link>
        </p>
      )}
      {formError && <p role="alert" className="text-body-sm text-destructive">{formError}</p>}

      <Button type="submit" disabled={createTemplate.isPending} className="self-start">
        {createTemplate.isPending ? t('Sending to Meta…') : t('Send to Meta\'s review')}
      </Button>
    </form>
  )
}
