import { useState } from 'react'

import {
  CATEGORY_LABELS,
  checkTemplateValues,
  hasValueErrors,
  previewTemplate,
  VariableFields,
  type MessageTemplate,
  type TemplateValueErrors,
} from '@/features/message-templates'
import { DialogView } from '@/shared/components/dialog-view'
import { t } from '@/shared/i18n'

import { useSendTemplate } from '../api/chat-mutations'
import { MessageBubble } from './message-bubble'

interface TemplateValuesFormProps {
  chatId: string
  template: MessageTemplate // an approved one
  onBack: () => void
  onCancel: () => void
  onSent: () => void
}

// The dialog's view to send a template: one field per variable, the bubble as it will look, and Send
export function TemplateValuesForm({ chatId, template, onBack, onCancel, onSent }: TemplateValuesFormProps) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<TemplateValueErrors>({ variables: {} })
  const sendTemplate = useSendTemplate(chatId)
  const [previewedAt] = useState(() => new Date().toISOString()) // the preview bubble's time

  function handleSubmit() {
    const found = checkTemplateValues(template, values)
    setErrors(found)
    if (hasValueErrors(found)) return

    sendTemplate.mutate({ template_id: template.id, values }, { onSuccess: onSent })
  }

  function handleValueChange(variable: string, value: string) {
    setValues((current) => ({ ...current, [variable]: value }))
  }

  const formError = errors.tooLong ?? sendTemplate.error?.message

  return (
    <DialogView
      title={t('Send a template')}
      description={
        <p>
          <span className="font-medium">{template.name}</span> · {CATEGORY_LABELS[template.category]}
        </p>
      }
      onBack={onBack}
      onCancel={onCancel}
      error={formError}
      submit={{
        label: t('Send template'),
        pendingLabel: t('Sending…'),
        isPending: sendTemplate.isPending,
        onSubmit: handleSubmit,
      }}
    >
      <VariableFields
        idPrefix="template-value"
        variables={template.variables}
        values={values}
        errors={errors.variables}
        placeholders={template.examples}
        onChange={handleValueChange}
      />

      {/* The chat's own bubble, so it looks as it will once sent; a variable not filled yet shows as {{name}} */}
      <ol aria-label={t('Preview')}>
        <MessageBubble
          chatId={chatId}
          message={{
            id: 'preview',
            sender_type: 'TENANT_MEMBER',
            sender_tenant_member_id: null,
            content: previewTemplate(template.body, values),
            type: 'TEXT',
            payload: {},
            status: null,
            failure_reason: null,
            failure_code: null,
            created_at: previewedAt,
          }}
        />
      </ol>
    </DialogView>
  )
}
