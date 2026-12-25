import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { chatQueries } from '@/features/chats'
import { t } from '@/shared/i18n'

interface ReceiptFileProps {
  chatId: string
  messageId: string
}

// The photo or PDF the client sent, from the chat's private bucket by a signed link. A photo shows; anything the image
// tag can't draw (a PDF) is a link to open
export function ReceiptFile({ chatId, messageId }: ReceiptFileProps) {
  const { data: link, isPending, isError } = useQuery(chatQueries.mediaLink(chatId, messageId))
  const [notAnImage, setNotAnImage] = useState(false)

  if (isPending) return <p className="text-body-sm text-muted-foreground">{t('Loading the receipt…')}</p>
  if (isError) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        {t('The receipt could not be loaded. Open the chat to see it.')}
      </p>
    )
  }
  if (notAnImage) {
    return (
      <a href={link.url} target="_blank" rel="noreferrer" className="text-body-sm underline">
        {t('Open the receipt')}
      </a>
    )
  }
  return (
    <a href={link.url} target="_blank" rel="noreferrer" className="block">
      <img
        src={link.url}
        alt={t('The receipt the client sent')}
        className="max-h-96 w-full rounded-lg border object-contain"
        onError={() => setNotAnImage(true)}
      />
    </a>
  )
}
