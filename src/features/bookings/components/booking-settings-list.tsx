import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'

import { useCurrentTenant } from '@/features/tenants'
import { InlineField } from '@/shared/components/inline-field'
import { SettingRow } from '@/shared/components/setting-row'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Switch } from '@/shared/components/ui/switch'
import { t } from '@/shared/i18n'
import { normalizeAmount } from '@/shared/lib'
import { useWriteLock } from '@/shared/hooks'

import { useChangeBookingSettings } from '../api/booking-mutations'
import { bookingQueries } from '../api/booking-queries'
import {
  checkDeliveryFee,
  choiceText,
  choiceValue,
  DEFAULT_BOOKING_SETTINGS,
  settingChoices,
  type BookingSettings,
  type ChoiceSetting,
} from '../model/booking-settings'

interface ChoiceRow {
  setting: ChoiceSetting
  label: string
  hint: string
}

const APPOINTMENT_CHOICES: ChoiceRow[] = [
  {
    setting: 'slot_step_minutes',
    label: t('Start times every'),
    hint: t('Free times fall on this grid (9:00, 9:30…), whatever the length of the service.'),
  },
  {
    setting: 'buffer_minutes',
    label: t('Time between appointments'),
    hint: t('Kept free after each one, to get ready for the next.'),
  },
  {
    setting: 'max_advance_days',
    label: t('Clients can book up to'),
    hint: t('Members can still book further ahead by hand.'),
  },
  {
    setting: 'client_cancel_notice_minutes',
    label: t('Clients can cancel or move'),
    hint: t('Up to this long before the start, from the chat. After it, a member helps them; members can always cancel and move.'),
  },
  {
    setting: 'confirmation_deadline_minutes',
    label: t('Clients confirm they’re coming by'),
    hint: t('Clients are asked to confirm. One who hasn’t by then shows “Did not answer: you may call them”; their time stays taken.'),
  },
]

const ORDER_LEAD: ChoiceRow = {
  setting: 'order_lead_minutes',
  label: t('Orders need notice of'),
  hint: t('The least time before an order is due. A date with no time is judged by its day.'),
}

// How the business takes bookings: each setting belongs to a module and shows while the business has it on. A change
// sends the other settings as the server last said them (the backend takes them whole)
export function BookingSettingsList() {
  const tenant = useCurrentTenant()
  const { data: settings, isError } = useQuery(bookingQueries.settings())
  const change = useChangeBookingSettings()
  // While it saves, the controls show what was asked
  const shown = (change.isPending ? change.variables : settings) ?? DEFAULT_BOOKING_SETTINGS
  const lock = useWriteLock()
  const disabled = !settings || change.isPending || lock !== null

  if (isError) return <p className="text-body-sm text-muted-foreground">{t('The settings didn’t load. Try again in a moment.')}</p>

  function save(changes: Partial<BookingSettings>) {
    if (settings) change.mutate({ ...settings, ...changes }, { onError: (error) => toast.error(error.message) })
  }

  function choiceRow({ setting, label, hint }: ChoiceRow) {
    return (
      <SettingRow key={setting} label={label} hint={hint}>
        <Select
          value={choiceText(shown[setting])}
          disabled={disabled}
          onValueChange={(text) => save({ [setting]: choiceValue(text) })}
        >
          <SelectTrigger aria-label={label} className="w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {settingChoices(setting, shown[setting]).map((choice) => (
              <SelectItem key={choice.value} value={choice.value}>
                {choice.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingRow>
    )
  }

  return (
    <ul className="flex flex-col gap-2">
      {tenant?.modules.includes('APPOINTMENTS') && (
        <>
          <SettingRow
            label={t('Several appointments a day')}
            hint={t('A client can book more than one appointment on the same day. Off: they keep one a day.')}
          >
            <Switch
              aria-label={t('Several appointments a day')}
              checked={shown.several_appointments_per_day}
              disabled={disabled}
              onCheckedChange={(several_appointments_per_day) => save({ several_appointments_per_day })}
            />
          </SettingRow>
          {APPOINTMENT_CHOICES.map(choiceRow)}
        </>
      )}
      {tenant?.modules.includes('ORDERS') && (
        <>
          {choiceRow(ORDER_LEAD)}
          <SettingRow label={t('Delivery fee')} hint={t('Added to every order to be delivered. 0: delivery is free.')}>
            <InlineField
              key={shown.delivery_fee}
              label={t('Delivery fee')}
              className="w-64"
              inputMode="decimal"
              value={shown.delivery_fee}
              check={checkDeliveryFee}
              save={(text) => {
                if (!settings) return Promise.resolve()
                const next = { ...settings, delivery_fee: normalizeAmount(text) }
                return change.mutateAsync(next).catch((error: Error) => {
                  toast.error(error.message)
                  throw error
                })
              }}
            />
          </SettingRow>
          <SettingRow
            label={t('Accept orders at once')}
            hint={t('A placed order is accepted without anyone looking at it. Off: a member accepts or rejects each one.')}
          >
            <Switch
              aria-label={t('Accept orders at once')}
              checked={shown.auto_accept_orders}
              disabled={disabled}
              onCheckedChange={(auto_accept_orders) => save({ auto_accept_orders })}
            />
          </SettingRow>
        </>
      )}
    </ul>
  )
}
