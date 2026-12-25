import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'

import {
  CATEGORY_LABELS,
  messageTemplateQueries,
  pickerTemplates,
  STATUS_INFO,
  type MessageTemplate,
} from '@/features/message-templates'
import { canOpen, useCurrentTenant } from '@/features/tenants'
import { PaymentMethodCard, whatsAppConnectionQueries } from '@/features/whatsapp-connection'
import { DialogView } from '@/shared/components/dialog-view'
import { SearchInput } from '@/shared/components/search-input'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { t, tx } from '@/shared/i18n'

import { TemplateValuesForm } from './template-values-form'

interface TemplatePickerProps {
  chatId: string
  onClose: () => void // once the template is sent, or when the dialog is left
}

// The template dialog's views: the templates to choose from and, once one is chosen, its values to fill
export function TemplatePicker({ chatId, onClose }: TemplatePickerProps) {
  const [chosenId, setChosenId] = useState<string>()
  const list = useQuery(messageTemplateQueries.list()) // alongside the number, not after it
  // Read from the list, which stays live: one Meta stops approving meanwhile goes back to it
  const chosen = list.data?.find((template) => template.id === chosenId && template.status === 'APPROVED')

  if (chosen) {
    return (
      <TemplateValuesForm
        chatId={chatId}
        template={chosen}
        onBack={() => setChosenId(undefined)}
        onCancel={onClose}
        onSent={onClose}
      />
    )
  }

  return (
    <DialogView
      title={t('Send a template')}
      description={t('WhatsApp bills your business for each delivered template, and marketing ones cost more. Sending one doesn\'t reopen the 24-hour window: the client\'s answer does.')}
      onCancel={onClose}
    >
      <TemplateOptions list={list} onChoose={setChosenId} />
    </DialogView>
  )
}

interface TemplateOptionsProps {
  list: UseQueryResult<MessageTemplate[]>
  onChoose: (templateId: string) => void
}

// While the business can't send templates, why instead of them. A number that can't be read leaves
// them: the server still refuses what mustn't go
function TemplateOptions({ list, onChoose }: TemplateOptionsProps) {
  const connection = useQuery(whatsAppConnectionQueries.detail())

  if (connection.isPending) return <LoadingTemplates />

  const number = connection.data?.status === 'ACTIVE' ? connection.data : null
  const isOff = number !== null && !number.templates_enabled
  // Staff turned them on without a payment method: the templates are what's wanted here, not the card
  const isOnWithoutCard = number !== null && number.templates_enabled && !number.payment_method_ready

  return (
    <div className="flex min-w-0 flex-col gap-2">
      {/* Stays in place when the templates come back, so it can confirm what its check found */}
      {!isOnWithoutCard && <PaymentMethodCard />}
      {!isOff && <TemplateChoice list={list} onChoose={onChoose} />}
      {isOff && number.payment_method_ready && (
        <p className="text-body-sm text-muted-foreground">
          {t('Sending templates is turned off for your business. Contact Urpi to turn it on.')}
        </p>
      )}
    </div>
  )
}

function LoadingTemplates() {
  return <p className="text-body-sm text-muted-foreground">{t('Loading templates…')}</p>
}

function NoTemplates() {
  const tenant = useCurrentTenant()

  return (
    <p className="text-body-sm text-muted-foreground">
      {t('No templates yet.')}{' '}
      {canOpen(tenant, '/templates') ? (
        tx('{create} and send it once Meta approves it.', { create: <Link to="/templates">{t('Create one')}</Link> })
      ) : (
        t('Ask your business’s owner to create one.')
      )}
    </p>
  )
}

// Choose a template: approved ones first; the others show why they can't go
function TemplateChoice({ list: { data: templates, error }, onChoose }: TemplateOptionsProps) {
  const [search, setSearch] = useState('')

  if (error) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        {error.message}
      </p>
    )
  }
  if (!templates) return <LoadingTemplates />
  if (templates.length === 0) return <NoTemplates />

  const found = pickerTemplates(templates, search)

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <SearchInput
        className="md:max-w-none"
        value={search}
        onCommit={setSearch}
        placeholder={t('Search templates')}
        aria-label={t('Search templates')}
      />
      {found.length === 0 && <p className="text-body-sm text-muted-foreground">{t('No template matches')}</p>}
      <ul className="flex flex-col gap-2">
        {found.map((template) => (
          <li key={template.id}>
            {/* A card-shaped Button: its focus ring and disabled look, with the text stacked and wrapping */}
            <Button
              type="button"
              variant="outline"
              disabled={template.status !== 'APPROVED'}
              onClick={() => onChoose(template.id)}
              className="h-auto w-full flex-col items-stretch gap-1 p-2 text-left font-normal whitespace-normal"
            >
              <span className="flex flex-wrap items-center gap-2">
                <span className="min-w-0 truncate font-medium">{template.name}</span>
                <small>{template.language}</small>
                <Badge variant="outline">{CATEGORY_LABELS[template.category]}</Badge>
                {template.status !== 'APPROVED' && <Badge variant="secondary">{STATUS_INFO[template.status].label}</Badge>}
              </span>
              <span className="line-clamp-2 text-body-sm text-muted-foreground">{template.body}</span>
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}
