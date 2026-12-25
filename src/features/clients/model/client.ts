import { t } from '@/shared/i18n'

// Mirrors ClientOut (app/modules/client/api/schemas.py)
type ClientSource = 'CHAT' | 'MANUAL'

export interface Client {
  id: string
  phone_number: string // E.164
  first_name: string | null
  last_name: string | null
  whatsapp_name: string | null // the profile name WhatsApp sent with their last message
  display_name: string | null // first and last name, else the WhatsApp name; null when neither is known
  tags: string[]
  notes: string | null
  source: ClientSource // CHAT: wrote first; MANUAL: a member added them, a prospect found elsewhere
}

// Mirrors ClientIn: a prospect the business found outside WhatsApp. Names are optional
export interface AddClientInput {
  phone_number: string
  first_name?: string
  last_name?: string
}

// Limit copied from the backend (NAME_MAX_LENGTH), for client-side checks
export const CLIENT_NAME_MAX_LENGTH = 100

// E.164: "+", then the country code and number, 8 to 15 digits, never starting with 0 (the backend's rule)
const E164 = /^\+[1-9]\d{7,14}$/

export function isE164(phoneNumber: string) {
  return E164.test(phoneNumber.trim())
}

// How the app names a client: who they are, else their number
export function clientLabel(client: Pick<Client, 'display_name' | 'phone_number'>) {
  return client.display_name ?? client.phone_number
}

// Mirrors ClientNameIn: the name a member gives; the first name can't be blank
export interface ClientNameInput {
  first_name: string
  last_name: string | null
}

// Mirrors ClientProfileIn: the tags and notes kept about a client, replaced whole
export interface ClientProfileInput {
  tags: string[]
  notes: string | null
}

// Limits copied from the backend (client/domain/entities.py), for client-side checks
export const CLIENT_TAGS_MAX = 20
export const CLIENT_TAG_MAX_LENGTH = 30
export const CLIENT_NOTES_MAX_LENGTH = 2000

// A tag typed by a member, added to the client's: trimmed, and kept once whatever its letters (as the backend does).
// error: why it wasn't added; the tags are then the same
export function addTag(tags: string[], text: string): { tags: string[]; error?: string } {
  const tag = text.trim()
  if (!tag) return { tags }
  if (tag.length > CLIENT_TAG_MAX_LENGTH) return { tags, error: t('{CLIENT_TAG_MAX_LENGTH} characters at most', { CLIENT_TAG_MAX_LENGTH }) }
  if (tags.some((kept) => kept.toLowerCase() === tag.toLowerCase())) return { tags }
  if (tags.length >= CLIENT_TAGS_MAX) return { tags, error: t('A client has {CLIENT_TAGS_MAX} tags at most', { CLIENT_TAGS_MAX }) }
  return { tags: [...tags, tag] }
}
