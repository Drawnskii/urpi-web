import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'

import { SettingRow } from '@/shared/components/setting-row'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { Switch } from '@/shared/components/ui/switch'
import { t } from '@/shared/i18n'
import { formatDateTime } from '@/shared/lib'

import { useAllowSupportAccess, useApproveSupport, useEndSupport } from '../api/support-mutations'
import { supportQueries } from '../api/support-queries'
import { changeLines, entryLabel, MODE_LABELS, STATUS_LABELS, type Security } from '../model/support'

const report = { onError: (error: Error) => toast.error(error.message) }

// The business's Security: whether Urpi support may enter without asking, and every time it did
export function SecuritySection({ canChange }: { canChange: boolean }) {
  const { data: security, isError } = useQuery(supportQueries.security())
  const allow = useAllowSupportAccess()

  if (isError) return <p className="text-body-sm text-muted-foreground">{t('It didn’t load. Try again in a moment.')}</p>
  if (!security) return <Skeleton aria-hidden="true" className="h-24 w-full rounded-lg" />

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-2">
        <SettingRow
          label={t('Allow Urpi support to enter')}
          hint={t('On: they can come in to help, and you see it here. Off: each visit waits until you approve it.')}
        >
          <Switch
            aria-label={t('Allow Urpi support to enter')}
            checked={allow.isPending ? allow.variables : security.support_access_allowed}
            disabled={!canChange || allow.isPending}
            onCheckedChange={(allowed) => allow.mutate(allowed, report)}
          />
        </SettingRow>
      </ul>
      <h3 className="text-body font-medium">{t('Support visits')}</h3>
      {security.sessions.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">{t('Urpi support has never entered this business.')}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {security.sessions.map((session) => (
            <Visit key={session.id} session={session} canChange={canChange} />
          ))}
        </ul>
      )}
    </div>
  )
}

function Visit({ session, canChange }: { session: Security['sessions'][number]; canChange: boolean }) {
  const approve = useApproveSupport()
  const end = useEndSupport()
  const { id, staff_name, reason, status, mode, act_reason, created_at, entries } = session
  const isOpen = status === 'WAITING' || status === 'ACTIVE'

  return (
    <li className="flex flex-col gap-2 rounded-lg border p-3 text-body-sm">
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="text-body font-medium">{staff_name}</h4>
        <Badge variant={isOpen ? 'secondary' : 'outline'}>{STATUS_LABELS[status]}</Badge>
        <time dateTime={created_at} className="text-muted-foreground">
          {formatDateTime(created_at)}
        </time>
      </div>
      <p>{reason}</p>
      <p className="text-muted-foreground">
        {act_reason ? `${MODE_LABELS.ACT}: ${act_reason}` : MODE_LABELS[mode]}
      </p>
      {canChange && isOpen && (
        <div className="flex gap-2">
          {status === 'WAITING' && (
            <Button type="button" size="sm" disabled={approve.isPending} onClick={() => approve.mutate(id, report)}>
              {t('Approve')}
            </Button>
          )}
          <Button type="button" size="sm" variant="outline" disabled={end.isPending} onClick={() => end.mutate(id, report)}>
            {status === 'WAITING' ? t('Turn down') : t('End now')}
          </Button>
        </div>
      )}
      <details>
        <summary className="cursor-pointer">{t('What happened')}</summary>
        <ol className="mt-2 flex flex-col gap-2 border-l pl-3">
          {entries.map((entry, index) => (
            <li key={`${entry.created_at}-${index}`} className="flex flex-col">
              <span>
                <time dateTime={entry.created_at} className="text-muted-foreground">
                  {formatDateTime(entry.created_at)}
                </time>{' '}
                {entryLabel(entry)}
              </span>
              {entry.detail?.changes?.map((change, position) => (
                <span key={`${change.entity}-${change.id}-${position}`} className="block pl-3 break-words text-muted-foreground">
                  {changeLines(change).map((line, at) => (
                    <span key={at} className="block">
                      {line}
                    </span>
                  ))}
                </span>
              ))}
              {entry.detail?.more && <span className="pl-3 text-muted-foreground">{t('And {more} more.', { more: entry.detail.more })}</span>}
            </li>
          ))}
        </ol>
      </details>
    </li>
  )
}
