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
  if (!title) errors.title = 'Required'
  else if (title.length > SOURCE_TITLE_MAX_LENGTH) errors.title = `At most ${SOURCE_TITLE_MAX_LENGTH} characters`
  if (kind === 'TEXT') {
    if (!draft.text.trim()) errors.text = 'Required'
    else if (draft.text.length > SOURCE_TEXT_MAX_LENGTH) {
      errors.text = `At most ${SOURCE_TEXT_MAX_LENGTH.toLocaleString()} characters`
    }
  } else if (!draft.file) errors.file = 'Choose a file'
  else if (!EXTENSIONS.some((extension) => draft.file?.name.toLowerCase().endsWith(extension))) {
    errors.file = 'Urpi reads PDF, photos (JPG, PNG, WebP), Word, Excel, CSV and text files'
  } else if (draft.file.size === 0) errors.file = 'The file is empty'
  else if (draft.file.size > UPLOAD_MAX_MB * 1024 * 1024) errors.file = `The file is over ${UPLOAD_MAX_MB} MB`
  return errors
}
