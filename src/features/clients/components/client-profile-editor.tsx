import { XIcon } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { toast } from 'sonner'

import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import { useWriteLock } from '@/shared/hooks'
import { t } from '@/shared/i18n'

import { useChangeClientProfile } from '../api/client-mutations'
import { addTag, CLIENT_NOTES_MAX_LENGTH, CLIENT_TAG_MAX_LENGTH, type Client } from '../model/client'

interface ClientProfileEditorProps {
  client: Client
}

// What the business keeps about the client: tags, saved as each is added or removed, and notes, saved with their button.
// The backend replaces both whole, so every save sends the other as the server last gave it, and nothing is sent
// while a save is on its way
export function ClientProfileEditor({ client }: ClientProfileEditorProps) {
  const [tagText, setTagText] = useState('')
  const [tagError, setTagError] = useState<string>()
  const [notes, setNotes] = useState(client.notes ?? '')
  const lock = useWriteLock()
  const change = useChangeClientProfile(client.id)
  const notesChanged = notes.trim() !== (client.notes ?? '')

  function saveTags(tags: string[]) {
    change.mutate(
      { tags, notes: client.notes },
      { onSuccess: () => setTagText(''), onError: (error) => toast.error(error.message) },
    )
  }

  function handleAddTag(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const added = addTag(client.tags, tagText)
    setTagError(added.error)
    if (added.tags !== client.tags) saveTags(added.tags)
    else if (!added.error) setTagText('')
  }

  function handleSaveNotes(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    change.mutate(
      { tags: client.tags, notes: notes.trim() || null },
      {
        onSuccess: (saved) => setNotes(saved.notes ?? ''),
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="client-tags" className="flex flex-col gap-2">
        <h2 id="client-tags" className="text-h4">
          {t('Tags')}
        </h2>
        {client.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {client.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="gap-1 pr-1">
                {tag}
                <button
                  type="button"
                  aria-label={t('Remove the tag {tag}', { tag })}
                  disabled={change.isPending || lock !== null}
                  title={lock ?? undefined}
                  onClick={() => saveTags(client.tags.filter((kept) => kept !== tag))}
                  className="rounded-full outline-hidden hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <XIcon aria-hidden="true" className="size-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
        <form onSubmit={handleAddTag} className="flex max-w-sm gap-2">
          <Label htmlFor="client-new-tag" className="sr-only">
            {t('New tag')}
          </Label>
          <Input
            id="client-new-tag"
            autoComplete="off"
            placeholder={t('Add a tag')}
            maxLength={CLIENT_TAG_MAX_LENGTH + 1}
            value={tagText}
            onChange={(event) => setTagText(event.target.value)}
            aria-invalid={Boolean(tagError)}
          />
          <Button type="submit" variant="outline" disabled={change.isPending || !tagText.trim()}>
            {t('Add')}
          </Button>
        </form>
        {tagError && <p className="text-body-sm text-destructive">{tagError}</p>}
      </section>
      <form onSubmit={handleSaveNotes} className="flex flex-col gap-2">
        <Label htmlFor="client-notes" className="text-h4">
          {t('Notes')}
        </Label>
        <Textarea
          id="client-notes"
          value={notes}
          maxLength={CLIENT_NOTES_MAX_LENGTH}
          onChange={(event) => setNotes(event.target.value)}
          placeholder={t('What the team should know about them')}
          rows={4}
        />
        <Button type="submit" size="sm" className="self-end" disabled={change.isPending || !notesChanged}>
          {change.isPending ? t('Saving…') : t('Save notes')}
        </Button>
      </form>
    </div>
  )
}
