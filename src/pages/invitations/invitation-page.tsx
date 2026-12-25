import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { authQueries, useLogout } from '@/features/auth'
import { useAcceptInvitation } from '@/features/tenants'
import { CenteredScreen } from '@/shared/components/centered-screen'
import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

const route = getRouteApi('/invitations/$token')

// Where an invitation's email leads, after signing in: outside the shell, as they aren't in the business yet
export function InvitationPage() {
  const { token } = route.useParams()
  const { data: user } = useSuspenseQuery(authQueries.me())
  const accept = useAcceptInvitation()
  const logout = useLogout()

  // A full reload: the business joined starts with an empty cache and its own live stream
  function handleAccept() {
    accept.mutate(token, { onSuccess: () => window.location.assign('/dashboard') })
  }

  return (
    <CenteredScreen title={t('Join your team on Urpi')} text={t('You\'re signed in as {email}.', { email: user.email })}>
      {accept.error && (
        <p role="alert" className="max-w-md text-destructive">
          {accept.error.message}
        </p>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" onClick={handleAccept} disabled={accept.isPending || accept.isSuccess}>
          {accept.isPending ? t('Joining…') : t('Accept invitation')}
        </Button>
        {/* For a link sent to another of their addresses */}
        <Button type="button" variant="ghost" onClick={() => logout.mutate()} disabled={logout.isPending}>
          {t('Sign out')}
        </Button>
      </div>
    </CenteredScreen>
  )
}
