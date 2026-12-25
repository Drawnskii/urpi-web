import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { toast } from 'sonner'

import { memberFullName, tenantQueries, UNNAMED_MEMBER, useCurrentTenant } from '@/features/tenants'
import { Button } from '@/shared/components/ui/button'
import { Switch } from '@/shared/components/ui/switch'
import { t } from '@/shared/i18n'

import { useChangeTeamAlert } from '../api/notification-mutations'
import { notificationQueries } from '../api/notification-queries'
import { EVENT_INFO } from '../model/notification'
import type { TeamAlert } from '../model/whatsapp-alerts'

// The owner's say over the WhatsApp alerts the business pays for: each member with a confirmed
// number, and which of their alerts are allowed. Their own choices stay theirs
export function TeamAlerts() {
  const { data: team, error, refetch } = useQuery(notificationQueries.team())
  const { data: members } = useSuspenseQuery(tenantQueries.members())
  const myMemberId = useCurrentTenant()?.member_id

  if (!team) {
    return error ? (
      <div className="flex flex-col items-start gap-2">
        <p role="alert">{t('Couldn’t load your team’s alerts.')}</p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>
          {t('Try again')}
        </Button>
      </div>
    ) : (
      <p className="text-muted-foreground">{t('Loading…')}</p>
    )
  }
  if (team.length === 0) return <p className="text-muted-foreground">{t('Nobody has confirmed a WhatsApp number yet.')}</p>

  const names = new Map(members.map((member) => [member.member_id, memberFullName(member)]))

  return (
    <ul className="flex flex-col gap-4">
      {team.map(({ member_id: memberId, alerts }) => {
        const name = (memberId === myMemberId ? t('You') : names.get(memberId)) || UNNAMED_MEMBER
        return (
          <li key={memberId} className="flex flex-col gap-1">
            <h3 className="font-medium">{name}</h3>
            <ul>
              {alerts.map((alert) => {
                const { label } = EVENT_INFO[alert.type]
                return (
                  <li
                    key={`${alert.type} ${alert.channel}`}
                    className="flex items-center justify-between gap-3 border-b py-2"
                  >
                    <span>
                      {label}
                      {!alert.chosen && (
                        <span className="block text-body-sm text-muted-foreground">{t('Off by their own choice')}</span>
                      )}
                    </span>
                    <AllowSwitch memberId={memberId} alert={alert} label={t('Allow {label} for {name}', { label, name })} />
                  </li>
                )
              })}
            </ul>
          </li>
        )
      })}
    </ul>
  )
}

function AllowSwitch({ memberId, alert, label }: { memberId: string; alert: TeamAlert; label: string }) {
  const change = useChangeTeamAlert()
  // While it saves, the switch shows what was asked
  const isAllowed = change.isPending ? change.variables.allowed : !alert.blocked

  function handleChange(allowed: boolean) {
    change.mutate(
      { member_id: memberId, type: alert.type, channel: alert.channel, allowed },
      { onError: (error) => toast.error(error.message) },
    )
  }

  return <Switch checked={isAllowed} disabled={change.isPending} onCheckedChange={handleChange} aria-label={label} />
}
