import type { Language } from '@/shared/i18n'

// Mirrors UserOut (app/modules/auth/api/schemas.py): who is signed in. Their businesses come from GET /tenants
export interface User {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  language: Language // what they read Urpi in, on any device
}

// Mirrors ChangeNameIn
export interface ChangeNameInput {
  first_name: string
  last_name: string | null
}

export const NAME_MAX_LENGTH = 100

// Mirrors LogoutOut: where the browser goes so WorkOS ends its session too, then back to /signed-out
export interface LogoutResult {
  logout_url: string
}

// The name when WorkOS has one (it's optional at sign-up), else the email
export function userDisplayName(user: User) {
  const name = [user.first_name, user.last_name].filter(Boolean).join(' ')
  return name || user.email
}
