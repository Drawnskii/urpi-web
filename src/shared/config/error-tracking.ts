import type { ErrorEvent } from '@sentry/browser'

import { env } from './env'

// Sentry gets an error's type and where in the code it happened, never what it was about: not its message (an API's
// can quote a name or a number), the page's address (an invitation's holds its token) or what led up to it
export function scrubError(event: ErrorEvent): ErrorEvent {
  delete event.request
  delete event.user
  delete event.extra
  delete event.message
  delete event.transaction
  for (const exception of event.exception?.values ?? []) delete exception.value
  return event
}

// The options createRoot takes. Without VITE_SENTRY_DSN nothing is loaded or reported
export function startErrorTracking() {
  const dsn = env.sentryDsn
  if (!dsn) return {}

  // Its own chunk, with only the two names taken from it. It hears uncaught errors and rejections by itself, React's
  // uncaught ones too
  const capture = import('@sentry/browser')
    .then(({ init, captureException }) => {
      init({
        dsn,
        environment: import.meta.env.MODE,
        dataCollection: { userInfo: false },
        beforeBreadcrumb: () => null,
        beforeSend: scrubError,
      })
      return captureException
    })
    // A chunk that doesn't load (offline, a new version deployed) leaves the app as it was
    .catch(() => null)

  return {
    // What an error boundary caught reaches no one else
    onCaughtError: (error: unknown) => {
      console.error(error)
      void capture.then((captureException) => captureException?.(error))
    },
  }
}
