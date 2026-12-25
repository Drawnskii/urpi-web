import { t } from '@/shared/i18n'

// Answers the team repeats, inserted into a message with "/" and their shortcut

// Mirrors SavedReplyOut (app/modules/chat/api/schemas.py)
export interface SavedReply {
  id: string
  shortcut: string // lower case, one word, one per business
  content: string
}

// Mirrors SavedReplyIn
export type SavedReplyInput = Omit<SavedReply, 'id'>

// Copied from the backend's SavedReplyEntity, for the fields' limits
export const SHORTCUT_MAX_LENGTH = 32
export const SAVED_REPLY_MAX_LENGTH = 4096

// What the shortcut field holds as it's typed: one word in lower case, without "/"
export function toShortcut(text: string) {
  return text.toLowerCase().replace(/[\s/]/g, '')
}

export type SavedReplyErrors = Partial<Record<keyof SavedReplyInput, string>>

// What's missing before saving; the fields keep the rest (one word, the longest each holds)
export function checkSavedReply({ shortcut, content }: SavedReplyInput): SavedReplyErrors {
  const errors: SavedReplyErrors = {}
  if (!shortcut) errors.shortcut = t('Required')
  if (!content.trim()) errors.content = t('Required')
  return errors
}

// A "/word" being typed: where its "/" is, where the caret is, and what follows the "/"
interface SlashToken {
  start: number
  end: number
  query: string
}

// The "/word" the caret is at the end of or inside, when the "/" starts the text or follows a space:
// "and/or" and links aren't one
export function slashToken(text: string, caret: number): SlashToken | null {
  const match = /(?:^|\s)\/([^\s/]*)$/.exec(text.slice(0, caret))
  if (!match) return null
  const query = match[1]
  return { start: caret - query.length - 1, end: caret, query }
}

// Without accents or case: "direccion" finds "Dirección"
function plain(text: string) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

// The replies for what's typed after "/": those whose shortcut starts with it, then those that hold
// it in their shortcut or text. Each group keeps the list's order
export function matchSavedReplies(replies: SavedReply[], query: string): SavedReply[] {
  const wanted = plain(query)
  const starting = replies.filter((reply) => plain(reply.shortcut).startsWith(wanted))
  const holding = replies.filter(
    (reply) => !starting.includes(reply) && plain(`${reply.shortcut} ${reply.content}`).includes(wanted),
  )
  return [...starting, ...holding]
}

// The text with the "/word" replaced by the reply's, and where the caret goes: after it
export function insertReply(text: string, token: SlashToken, content: string) {
  return {
    text: text.slice(0, token.start) + content + text.slice(token.end),
    caret: token.start + content.length,
  }
}
