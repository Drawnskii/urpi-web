import { useSuspenseQuery } from '@tanstack/react-query'
import { toast } from 'sonner'

import { Badge } from '@/shared/components/ui/badge'
import { Switch } from '@/shared/components/ui/switch'

import { useChangeNotificationChoice } from '../api/notification-mutations'
import { notificationQueries } from '../api/notification-queries'
import { CHANNEL_LABELS, EVENT_INFO, type NotificationChannel, type NotificationChoice } from '../model/notification'

const CHANNELS = Object.keys(CHANNEL_LABELS) as NotificationChannel[]

// Events down, channels across, a switch where they meet. Each change saves at once
export function NotificationChoices() {
  const { data: settings } = useSuspenseQuery(notificationQueries.settings())

  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b text-body-sm text-muted-foreground">
          <th scope="col" className="py-2 pr-4 font-normal">
            Event
          </th>
          {CHANNELS.map((channel) => (
            <th key={channel} scope="col" className="w-16 py-2 text-center font-normal sm:w-24">
              {CHANNEL_LABELS[channel]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {settings.events.map((event) => {
          const { label, hint } = EVENT_INFO[event.type]
          return (
            <tr key={event.type} className="border-b">
              <th scope="row" className="py-3 pr-4 font-normal">
                <span className="flex flex-wrap items-center gap-2">
                  {label}
                  {event.urgency === 'HIGH' && <Badge variant="secondary">Urgent</Badge>}
                </span>
                <span className="block text-body-sm text-muted-foreground">{hint}</span>
              </th>
              {CHANNELS.map((channel) => (
                <td key={channel} className="py-3 text-center">
                  <ChoiceSwitch
                    choice={{ type: event.type, channel, enabled: event.channels[channel] }}
                    label={`${label}, ${CHANNEL_LABELS[channel].toLowerCase()}`}
                  />
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

// Its own mutation: a second change drops the callbacks of the first, so a shared one would lose a
// refused switch's message as soon as another is clicked
function ChoiceSwitch({ choice, label }: { choice: NotificationChoice; label: string }) {
  const changeChoice = useChangeNotificationChoice()

  function handleChange(enabled: boolean) {
    changeChoice.mutate({ ...choice, enabled }, { onError: (error) => toast.error(error.message) })
  }

  return <Switch checked={choice.enabled} onCheckedChange={handleChange} aria-label={label} />
}
