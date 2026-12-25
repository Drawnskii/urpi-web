import { t } from '@/shared/i18n'

import { useAddSavedReply } from '../api/saved-reply-mutations'
import type { SavedReplyInput } from '../model/saved-reply'
import { SavedReplyForm } from './saved-reply-form'

const emptyReply: SavedReplyInput = { shortcut: '', content: '' }

export function AddSavedReplyForm() {
  const addReply = useAddSavedReply()

  return <SavedReplyForm initial={emptyReply} saveReply={addReply} submitLabel={t('Save reply')} />
}
