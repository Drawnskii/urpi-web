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
