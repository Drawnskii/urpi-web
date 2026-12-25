import { getRouteApi } from '@tanstack/react-router'

import { APP_LOGIN_URL } from '@/features/auth'
import { CenteredScreen } from '@/shared/components/centered-screen'
import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

const route = getRouteApi('/signed-out')

const MESSAGES = {
  none: { title: t('You\'re logged out'), text: t('Sign in to get back to your chats.'), action: t('Sign in') },
  sign_in_failed: { title: t('Signing in didn\'t work'), text: t('It was cancelled or took too long.'), action: t('Try again') },
  provider_unavailable: {
    title: t('Signing in didn\'t work'),
    text: t('The sign-in service didn\'t answer. Wait a moment and try again.'),
    action: t('Try again'),
  },
  session_rejected: {
    title: t('Signing in didn\'t stick'),
    text: t('Your sign-in was refused right after it finished. Wait a moment and try again; if it keeps happening, tell us.'),
    action: t('Try again'),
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
