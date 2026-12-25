import { http } from '@/shared/api'
import type { Language } from '@/shared/i18n'

import type { ChangeNameInput, LogoutResult, User } from '../model/user'

export const authApi = {
  // Who is signed in. 401 means "nobody": an answer, so the app's sign-in redirect stays out of it
  me: () => http<User>('/auth/me', { skipUnauthorizedHandler: true }),

  // 422 InvalidUserError, 503 while WorkOS doesn't answer
  changeName: (input: ChangeNameInput) => http<User>('/auth/me', { method: 'PATCH', body: input }),

  changeLanguage: (language: Language) => http<User>('/auth/me/language', { method: 'PUT', body: { language } }),

  // Deletes the session cookie; the browser goes to logout_url next, so WorkOS ends its session too
  logout: () => http<LogoutResult>('/auth/logout', { method: 'POST' }),
}
