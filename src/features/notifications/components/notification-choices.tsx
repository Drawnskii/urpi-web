import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'

import { Badge } from '@/shared/components/ui/badge'
import { Switch } from '@/shared/components/ui/switch'
import { t } from '@/shared/i18n'

import { useChangeNotificationChoice } from '../api/notification-mutations'
import { notificationQueries } from '../api/notification-queries'
import { CHANNEL_LABELS, EVENT_INFO, type NotificationChannel, type NotificationChoice } from '../model/notification'
import { BLOCK_NOTES, blockNotes, choiceState } from '../model/whatsapp-alerts'
import { AddCardDialog } from './add-card-dialog'

const CHANNELS = Object.keys(CHANNEL_LABELS) as NotificationChannel[]

// Events down, channels across, a switch where they meet. Each change saves at once. Why a channel
// can't carry an event is written under the table
export function NotificationChoices() {
  const { data: settings } = useSuspenseQuery(notificationQueries.settings())
  const [isCardOpen, setIsCardOpen] = useState(false)
  const notes = blockNotes(settings.events)

  return (
    <>
      <table className="w-full border-collapse text-left max-sm:block">
        <thead className="max-sm:sr-only">
          <tr className="border-b text-body-sm text-muted-foreground">
            <th scope="col" className="py-2 pr-4 font-normal">
              {t('Event')}
            </th>
            {CHANNELS.map((channel) => (
              <th key={channel} scope="col" className="w-24 py-2 text-center font-normal">
                {CHANNEL_LABELS[channel]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {settings.events.map((event) => {
            const { label, hint } = EVENT_INFO[event.type]
            return (
              <tr key={event.type} className="border-b max-sm:flex max-sm:flex-wrap max-sm:pb-3">
                <th scope="row" className="py-3 font-normal max-sm:w-full sm:pr-4">
                  <span className="flex flex-wrap items-center gap-2">
                    {label}
                    {event.urgency === 'HIGH' && <Badge variant="secondary">{t('Urgent')}</Badge>}
                  </span>
                  <span className="block text-body-sm text-muted-foreground">{hint}</span>
                </th>
                {CHANNELS.map((channel) => {
                  const state = choiceState(event, channel)
                  const name = `${label}, ${CHANNEL_LABELS[channel]}`
                  return (
                    <td
                      key={channel}
                      className="py-3 text-center max-sm:flex max-sm:flex-1 max-sm:flex-col max-sm:items-center max-sm:gap-1 max-sm:py-0"
                    >
                      {/* Phones have no column headings: each switch says its channel */}
                      <span aria-hidden="true" className="text-body-sm text-muted-foreground sm:hidden">
                        {CHANNEL_LABELS[channel]}
                      </span>
                      {state.block === 'NOT_SUPPORTED' ? (
                        <>
                          <span aria-hidden="true" className="text-muted-foreground">
                            –
                          </span>
                          <span className="sr-only">{t('{name}: not available', { name })}</span>
                        </>
                      ) : (
                        <ChoiceSwitch
                          choice={{ type: event.type, channel, enabled: state.checked }}
                          label={name}
                          note={state.block && BLOCK_NOTES[state.block]}
                          disabled={state.isDisabled}
                          onNeedsCard={state.needsCard ? () => setIsCardOpen(true) : undefined}
                        />
                      )}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
      {notes.length > 0 && (
        <ul className="flex flex-col gap-1 text-body-sm text-muted-foreground">
          {notes.map((block) => (
            <li key={block}>{BLOCK_NOTES[block]}</li>
          ))}
        </ul>
      )}
      <AddCardDialog
        open={isCardOpen}
        onOpenChange={setIsCardOpen}
        price={Number(settings.alert_cost.usd_per_message)}
      />
    </>
  )
}

interface ChoiceSwitchProps {
  choice: NotificationChoice
  label: string
  note?: string // why it can't be sent as things stand
  disabled: boolean
  onNeedsCard?: () => void // switching on needs a payment method at Meta first
}

// Its own mutation: a second change drops the callbacks of the first, so a shared one would lose a
// refused switch's message as soon as another is clicked
function ChoiceSwitch({ choice, label, note, disabled, onNeedsCard }: ChoiceSwitchProps) {
  const changeChoice = useChangeNotificationChoice()

  function handleChange(enabled: boolean) {
    if (onNeedsCard) return onNeedsCard()
    changeChoice.mutate({ ...choice, enabled }, { onError: (error) => toast.error(error.message) })
  }

  return (
    <Switch checked={choice.enabled} disabled={disabled} onCheckedChange={handleChange} aria-label={label} title={note} />
  )
}
