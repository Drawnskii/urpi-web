import { XIcon } from 'lucide-react'
import type { KeyboardEvent } from 'react'

import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

import type { Draft } from '../hooks/use-draft'
import { ComposerField } from './composer-field'
import { ComposerForm } from './composer-form'
import { NoteLabel } from './note-label'

interface NoteComposerProps {
  draft: Draft
  onClose: () => void // back to the reply
}

// A ref that gives the box the focus when it opens: the member just asked to write in it
function focus(field: HTMLTextAreaElement | null) {
  field?.focus()
}

// A note for the team, in its own color so it's never taken for a reply. Writing one shows the
// client nothing
export function NoteComposer({ draft, onClose }: NoteComposerProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Escape') onClose()
  }

  return (
    <ComposerForm onSend={draft.send} error={draft.error?.message} cardClassName="bg-note text-note-foreground">
      <NoteLabel className="px-2 pt-1" />
      <ComposerField
        ref={focus}
        value={draft.content}
        onChange={(event) => draft.setContent(event.target.value)}
        onKeyDown={handleKeyDown}
        onSend={draft.send}
        placeholder={t('Write a note')}
        aria-label={t('Note')}
        className="placeholder:text-note-foreground/70"
      />
      <div className="flex items-center gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          <XIcon data-icon="inline-start" aria-hidden="true" />
          {t('Back to reply')}
        </Button>
        <Button type="submit" size="sm" className="ml-auto" disabled={!draft.content.trim()}>
          {t('Add note')}
        </Button>
      </div>
    </ComposerForm>
  )
}
