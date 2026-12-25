import { useSuspenseQuery } from '@tanstack/react-query'
import { PencilIcon, Trash2Icon } from 'lucide-react'
import { useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from '@/shared/components/ui/alert-dialog'
import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

import { useChangeSavedReply, useRemoveSavedReply } from '../api/saved-reply-mutations'
import { savedReplyQueries } from '../api/saved-reply-queries'
import type { SavedReply } from '../model/saved-reply'
import { SavedReplyForm } from './saved-reply-form'

export function SavedReplyList() {
  const { data: replies } = useSuspenseQuery(savedReplyQueries.list())

  if (replies.length === 0) return <p className="text-muted-foreground">{t('No saved replies yet.')}</p>

  return (
    <ul>
      {replies.map((reply) => (
        <SavedReplyItem key={reply.id} reply={reply} />
      ))}
    </ul>
  )
}

// One reply, or its form while it's being changed
function SavedReplyItem({ reply }: { reply: SavedReply }) {
  const [isEditing, setIsEditing] = useState(false)

  if (isEditing) {
    return (
      <li className="py-2">
        <ChangeSavedReply reply={reply} onDone={() => setIsEditing(false)} />
      </li>
    )
  }

  return (
    <li className="flex flex-col gap-1 py-2">
      <div className="flex items-center gap-2">
        <h3 className="min-w-0 flex-1 truncate font-mono text-h4">/{reply.shortcut}</h3>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t('Change /{shortcut}', { shortcut: reply.shortcut })}
          title={t('Change')}
          onClick={() => setIsEditing(true)}
        >
          <PencilIcon aria-hidden="true" />
        </Button>
        <RemoveSavedReplyButton reply={reply} />
      </div>
      <p className="wrap-break-word whitespace-pre-wrap">{reply.content}</p>
    </li>
  )
}

function ChangeSavedReply({ reply, onDone }: { reply: SavedReply; onDone: () => void }) {
  const changeReply = useChangeSavedReply(reply.id)

  return (
    <SavedReplyForm
      initial={{ shortcut: reply.shortcut, content: reply.content }}
      saveReply={changeReply}
      submitLabel={t('Save changes')}
      onSaved={onDone}
      onCancel={onDone}
    />
  )
}

// Asks first; the dialog stays open until the server confirms, or shows why not
function RemoveSavedReplyButton({ reply }: { reply: SavedReply }) {
  const [isOpen, setIsOpen] = useState(false)
  const removeReply = useRemoveSavedReply(reply.id)

  function handleOpenChange(open: boolean) {
    setIsOpen(open)
    if (!open) removeReply.reset()
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={t('Remove /{shortcut}', { shortcut: reply.shortcut })} title={t('Remove')}>
          <Trash2Icon aria-hidden="true" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        {/* The dialog stays open until the server confirms; the item, and the dialog with it, goes once the list is read again */}
        <DialogView
          alert
          title={t('Remove /{shortcut}?', { shortcut: reply.shortcut })}
          description={t('Nobody on your team can insert it any more. Messages already sent with it stay.')}
          cancelLabel={t('Keep it')}
          onCancel={() => handleOpenChange(false)}
          error={removeReply.error?.message}
          submit={{
            label: t('Remove'),
            pendingLabel: t('Removing…'),
            isPending: removeReply.isPending,
            destructive: true,
            onSubmit: () => removeReply.mutate(),
          }}
        />
      </AlertDialogContent>
    </AlertDialog>
  )
}
