import { useQuery, useSuspenseQuery } from '@tanstack/react-query'

import { Button } from '@/shared/components/ui/button'

import { useTurnOffPush, useTurnOnPush } from '../api/notification-mutations'
import { notificationQueries } from '../api/notification-queries'
import type { PushState } from '../model/push'

const STATE_TEXT: Record<PushState, string> = {
  unsupported: 'This browser can’t receive push notifications.',
  install:
    'On iPhone and iPad, add Urpi to your Home Screen first (iOS 16.4 or later): tap Share, then “Add to Home Screen”, open Urpi from there and come back to this page.',
  denied: 'Notifications are blocked for Urpi. Allow them in your browser’s settings for this site, then reload.',
  off: 'Off on this device.',
  on: 'On: this device gets your notifications, with Urpi closed too.',
}

interface PushSettingsProps {
  userId: string
}

// Push on this device: its own setting, whatever the others do
export function PushSettings({ userId }: PushSettingsProps) {
  const { data: settings } = useSuspenseQuery(notificationQueries.settings())
  const { data: state } = useQuery(notificationQueries.push())
  const turnOn = useTurnOnPush()
  const turnOff = useTurnOffPush()
  const error = turnOn.error ?? turnOff.error

  function handleTurnOn() {
    turnOn.mutate({ permission: Notification.requestPermission(), publicKey: settings.push_public_key, userId })
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <output className="block">{state ? STATE_TEXT[state] : 'Checking this device…'}</output>
      {state === 'off' && (
        <Button type="button" disabled={turnOn.isPending} onClick={handleTurnOn}>
          {turnOn.isPending ? 'Turning on…' : 'Turn on push'}
        </Button>
      )}
      {state === 'on' && (
        <Button type="button" variant="outline" disabled={turnOff.isPending} onClick={() => turnOff.mutate()}>
          Turn off push
        </Button>
      )}
      {error && (
        <p role="alert" className="text-body-sm text-destructive">
          {error.message}
        </p>
      )}
    </div>
  )
}
