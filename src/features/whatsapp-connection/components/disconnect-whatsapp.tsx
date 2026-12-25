import { useState } from 'react'

import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

import { useDisconnectWhatsAppAccount } from '../api/whatsapp-connection-mutations'
import type { WhatsAppConnection } from '../model/whatsapp-connection'

interface DisconnectWhatsAppProps {
  connection: WhatsAppConnection
  onDisconnected: () => void
}

// Two clicks: disconnecting stops every chat on the number at once
export function DisconnectWhatsApp({ connection, onDisconnected }: DisconnectWhatsAppProps) {
  const disconnect = useDisconnectWhatsAppAccount()
  const [isConfirming, setIsConfirming] = useState(false)

  if (!isConfirming) {
    return (
      <Button type="button" variant="outline" onClick={() => setIsConfirming(true)}>
        {t('Disconnect')}
      </Button>
    )
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <p>
        {t('Disconnect {phone_number}? Urpi stops receiving and sending its messages and forgets its access. Your chats stay.', { phone_number: connection.phone_number })}
      </p>
      <p className="text-body-sm text-muted-foreground">
        {t('To connect the number again, first turn off its two-step verification in WhatsApp Manager.')}
      </p>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="destructive"
          disabled={disconnect.isPending}
          onClick={() => disconnect.mutate(undefined, { onSuccess: onDisconnected })}
        >
          {disconnect.isPending ? t('Disconnecting…') : t('Yes, disconnect')}
        </Button>
        <Button type="button" variant="ghost" disabled={disconnect.isPending} onClick={() => setIsConfirming(false)}>
          {t('Cancel')}
        </Button>
      </div>
      {disconnect.error && <p role="alert" className="text-body-sm text-destructive">{disconnect.error.message}</p>}
    </div>
  )
}
