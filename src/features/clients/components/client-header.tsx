import { PencilIcon } from 'lucide-react'
import { useEffect, useRef, useState, type SubmitEvent } from 'react'

import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { t } from '@/shared/i18n'

import { useRenameClient } from '../api/client-mutations'
import { CLIENT_NAME_MAX_LENGTH, clientLabel, type Client } from '../model/client'

interface ClientHeaderProps {
  client: Client
}

// Who the client is: their name (a member gives it, or the client's own), number and how they came. The name is
// edited in place; the number never changes
export function ClientHeader({ client }: ClientHeaderProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [error, setError] = useState<string>()
  const firstNameField = useRef<HTMLInputElement>(null)
  const rename = useRenameClient(client.id)

  // Opening the form puts the cursor in its first field
  useEffect(() => {
    if (isEditing) firstNameField.current?.focus()
  }, [isEditing])

  function startEditing() {
    setFirstName(client.first_name ?? '')
    setLastName(client.last_name ?? '')
    setError(undefined)
    setIsEditing(true)
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const first = firstName.trim()
    const last = lastName.trim()
    if (!first) return setError(t('A first name is needed'))
    if (first.length > CLIENT_NAME_MAX_LENGTH || last.length > CLIENT_NAME_MAX_LENGTH) {
      return setError(t('{CLIENT_NAME_MAX_LENGTH} characters at most', { CLIENT_NAME_MAX_LENGTH }))
    }
    rename.mutate(
      { first_name: first, last_name: last || null },
      { onSuccess: () => setIsEditing(false), onError: (failure) => setError(failure.message) },
    )
  }

  return (
    <header className="flex flex-col gap-1">
      {isEditing ? (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
          <div className="grid max-w-md grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="client-first-name">{t('First name')}</Label>
              <Input
                id="client-first-name"
                autoComplete="off"
                ref={firstNameField}
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                aria-invalid={Boolean(error)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="client-last-name">{t('Last name')}</Label>
              <Input
                id="client-last-name"
                autoComplete="off"
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
              />
            </div>
          </div>
          {error && (
            <p role="alert" className="text-body-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={rename.isPending}>
              {rename.isPending ? t('Saving…') : t('Save name')}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
              {t('Cancel')}
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex items-center gap-2">
          <h1 className="text-h2">{clientLabel(client)}</h1>
          <Button type="button" variant="ghost" size="icon-sm" aria-label={t('Edit the name')} onClick={startEditing}>
            <PencilIcon aria-hidden="true" />
          </Button>
        </div>
      )}
      <p className="text-body-sm text-muted-foreground tabular-nums">
        {client.display_name && `${client.phone_number} · `}
        {client.source === 'MANUAL' ? t('Added by hand') : t('Wrote first on WhatsApp')}
        {client.whatsapp_name && client.whatsapp_name !== client.display_name && t(' · WhatsApp name: {whatsapp_name}', { whatsapp_name: client.whatsapp_name })}
      </p>
    </header>
  )
}
