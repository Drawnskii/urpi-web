import type { ReactNode, SubmitEvent } from 'react'

import { ComposerCard } from './composer-card'

interface ComposerFormProps {
  onSend: () => void
  error: string | undefined // why it didn't go, under the card
  cardClassName?: string
  children: ReactNode
}

// The composer with a text to send: a reply or a note
export function ComposerForm({ onSend, error, cardClassName, children }: ComposerFormProps) {
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    onSend()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 p-4">
      <ComposerCard className={cardClassName}>{children}</ComposerCard>
      {error && (
        <p role="alert" className="text-body-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  )
}
