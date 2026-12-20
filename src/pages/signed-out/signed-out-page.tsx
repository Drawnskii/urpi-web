import { getRouteApi } from '@tanstack/react-router'

import { APP_LOGIN_URL } from '@/features/auth'
import { CenteredScreen } from '@/shared/components/centered-screen'
import { Button } from '@/shared/components/ui/button'

const route = getRouteApi('/signed-out')

const MESSAGES = {
  none: { title: "You're logged out", text: 'Sign in to get back to your chats.', action: 'Sign in' },
  sign_in_failed: { title: "Signing in didn't work", text: 'It was cancelled or took too long.', action: 'Try again' },
  provider_unavailable: {
    title: "Signing in didn't work",
    text: "The sign-in service didn't answer. Wait a moment and try again.",
    action: 'Try again',
  },
  session_rejected: {
    title: "Signing in didn't stick",
    text: "Your sign-in was refused right after it finished. Wait a moment and try again; if it keeps happening, tell us.",
    action: 'Try again',
  },
} as const

// Public: no shell, no session. Also where a failed sign-in lands
export function SignedOutPage() {
  const { error } = route.useSearch()
  const message = MESSAGES[error ?? 'none']

  return (
    <CenteredScreen title={message.title} text={message.text}>
      {/* A full page navigation: signing in is the backend's route, not the router's */}
      <Button asChild>
        <a href={APP_LOGIN_URL}>{message.action}</a>
      </Button>
    </CenteredScreen>
  )
}
