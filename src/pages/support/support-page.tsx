import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import { supportQueries, ticketOf } from '@/features/support'
import { leavePage } from '@/shared/api'
import { CenteredScreen } from '@/shared/components/centered-screen'
import { t } from '@/shared/i18n'

// Public: the way in of a support visit (the admin app's link, with its ticket), and where one ends
export function SupportPage() {
  // Read once, then taken off the address: the ticket stays out of the browser's history
  const [ticket] = useState(() => ticketOf(window.location.hash))
  const { isSuccess, error } = useQuery({ ...supportQueries.enter(ticket ?? ''), enabled: ticket !== null })

  useEffect(() => {
    if (ticket) window.history.replaceState(null, '', window.location.pathname)
  }, [ticket])
  // A full load: nothing cached from whatever the browser was before
  useEffect(() => {
    if (isSuccess) leavePage('/dashboard')
  }, [isSuccess])

  if (!ticket) {
    return (
      <CenteredScreen title={t('Support session over')} text={t('To go back into a business, start another from the admin app.')}>
        {null}
      </CenteredScreen>
    )
  }
  return (
    <CenteredScreen title={error ? t('This link didn’t work') : t('Opening the business…')} text={error?.message ?? ''}>
      {null}
    </CenteredScreen>
  )
}
