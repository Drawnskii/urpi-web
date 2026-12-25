import { t } from '@/shared/i18n'
import { formatCount } from '@/shared/lib'

import { SOURCE_TEXT_MAX_LENGTH, SOURCE_TITLE_MAX_LENGTH, UPLOAD_ACCEPT, UPLOAD_MAX_MB } from './knowledge'

export interface SourceDraft {
  title: string
  text: string // a written source
  file: File | undefined // an uploaded one
  replacesCatalog: boolean
}

export type SourceErrors = Partial<Record<'title' | 'text' | 'file', string>>

export const emptySource: SourceDraft = { title: '', text: '', file: undefined, replacesCatalog: false }

// A title for a file the member didn't name: its name without the extension
export function titleOf(fileName: string) {
  return fileName.replace(/\.[^.]+$/, '').slice(0, SOURCE_TITLE_MAX_LENGTH)
}

const EXTENSIONS = UPLOAD_ACCEPT.split(',')

// What's missing or can't be read before sending: the backend says the same with a 422, but not before the bytes travel
export function checkSource(draft: SourceDraft, kind: 'FILE' | 'TEXT'): SourceErrors {
  const errors: SourceErrors = {}
  const title = draft.title.trim()
  if (!title) errors.title = t('Required')
  else if (title.length > SOURCE_TITLE_MAX_LENGTH) errors.title = t('At most {SOURCE_TITLE_MAX_LENGTH} characters', { SOURCE_TITLE_MAX_LENGTH })
  if (kind === 'TEXT') {
    if (!draft.text.trim()) errors.text = t('Required')
    else if (draft.text.length > SOURCE_TEXT_MAX_LENGTH) {
      errors.text = t('At most {count} characters', { count: formatCount(SOURCE_TEXT_MAX_LENGTH) })
    }
  } else if (!draft.file) errors.file = t('Choose a file')
  else if (!EXTENSIONS.some((extension) => draft.file?.name.toLowerCase().endsWith(extension))) {
    errors.file = t('Urpi reads PDF, photos (JPG, PNG, WebP), Word, Excel, CSV and text files')
  } else if (draft.file.size === 0) errors.file = t('The file is empty')
  else if (draft.file.size > UPLOAD_MAX_MB * 1024 * 1024) errors.file = t('The file is over {UPLOAD_MAX_MB} MB', { UPLOAD_MAX_MB })
  return errors
}
