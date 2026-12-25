import { PencilIcon, PlusIcon } from 'lucide-react'
import { useState } from 'react'

import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

import { useAddEntry, useChangeEntry, useRemoveEntry } from '../api/knowledge-mutations'
import { emptyEntry, entryChanges, entryInputOf } from '../model/entry-form'
import { ENTRY_KIND_LABELS, type KnowledgeEntry } from '../model/knowledge'
import { DocumentSection } from './document-section'
import { EntryForm } from './entry-form'
import { RemoveButton } from './remove-button'

interface EntriesSectionProps {
  entries: KnowledgeEntry[]
  canManage: boolean
}

// The questions, policies and story the agent answers from, in the order the business gave them
export function EntriesSection({ entries, canManage }: EntriesSectionProps) {
  const [isAdding, setIsAdding] = useState(false)

  return (
    <DocumentSection
      title={t('Questions, policies and story')}
      description={t('What clients ask, the rules of the business, and how it began.')}
      action={
        canManage &&
        !isAdding && (
          <Button type="button" variant="outline" size="sm" onClick={() => setIsAdding(true)}>
            <PlusIcon aria-hidden="true" />
            {t('Add')}
          </Button>
        )
      }
    >
      {isAdding && <AddEntry onDone={() => setIsAdding(false)} />}
      {entries.length === 0 && !isAdding && <p className="text-body-sm text-muted-foreground">{t('Nothing yet.')}</p>}
      <ul className="flex flex-col divide-y">
        {entries.map((entry) => (
          <EntryItem key={entry.id} entry={entry} canManage={canManage} />
        ))}
      </ul>
    </DocumentSection>
  )
}

function AddEntry({ onDone }: { onDone: () => void }) {
  const add = useAddEntry()

  return (
    <div className="mb-4 rounded-lg border p-3">
      <EntryForm
        initial={emptyEntry}
        save={add.mutateAsync}
        isPending={add.isPending}
        submitLabel={t('Add')}
        onSaved={onDone}
        onCancel={onDone}
      />
    </div>
  )
}

// One entry, or its form while it's being changed
function EntryItem({ entry, canManage }: { entry: KnowledgeEntry; canManage: boolean }) {
  const [isEditing, setIsEditing] = useState(false)
  const change = useChangeEntry()
  const remove = useRemoveEntry()

  if (isEditing) {
    return (
      <li className="py-3">
        <EntryForm
          initial={entryInputOf(entry)}
          // Nothing changed: nothing to send
          save={(input) => {
            const changes = entryChanges(entry, input)
            return changes ? change.mutateAsync({ entryId: entry.id, input: changes }) : Promise.resolve()
          }}
          isPending={change.isPending}
          submitLabel={t('Save changes')}
          onSaved={() => setIsEditing(false)}
          onCancel={() => setIsEditing(false)}
        />
      </li>
    )
  }

  return (
    <li className="flex flex-col gap-1 py-3">
      <div className="flex items-center gap-2">
        <h3 className="min-w-0 flex-1 text-h4">{entry.topic}</h3>
        <Badge variant="secondary">{ENTRY_KIND_LABELS[entry.kind]}</Badge>
        {canManage && (
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t('Change {topic}', { topic: entry.topic })}
              title={t('Change')}
              onClick={() => setIsEditing(true)}
            >
              <PencilIcon aria-hidden="true" />
            </Button>
            <RemoveButton
              what={entry.topic}
              description={t('The agent stops answering from it. Past chats stay as they were.')}
              remove={{
                mutate: () => remove.mutate(entry.id),
                reset: remove.reset,
                isPending: remove.isPending,
                error: remove.error,
              }}
            />
          </>
        )}
      </div>
      <p className="wrap-break-word whitespace-pre-wrap text-body-sm">{entry.content}</p>
    </li>
  )
}
