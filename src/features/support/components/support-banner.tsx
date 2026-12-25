import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { Button } from '@/shared/components/ui/button'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Textarea } from '@/shared/components/ui/textarea'
import { leavePage } from '@/shared/api'
import { t } from '@/shared/i18n'

import { useChangeSupportMode, useExitSupport, useExtendSupport } from '../api/support-mutations'
import { minutesLeft, MODE_LABELS, SUPPORT_REASON_MAX_LENGTH, type SupportSession } from '../model/support'

// Where a session that is over, or was left, ends up
const ENDED_PATH = '/support'

// The minutes the session has left, counted down on screen; at zero the page is left
function useCountdown(expiresAt: string | null) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15_000)
    return () => clearInterval(timer)
  }, [])
  const left = expiresAt ? minutesLeft(expiresAt, now) : null
  useEffect(() => {
    if (left === 0) leavePage(ENDED_PATH)
  }, [left])
  return left
}

interface SupportBannerProps {
  businessName: string
  session: SupportSession | undefined // undefined: still being read
}

// Always on screen during a support visit, so nobody forgets where they are
export function SupportBanner({ businessName, session }: SupportBannerProps) {
  const left = useCountdown(session?.expires_at ?? null)
  const extend = useExtendSupport()
  const exit = useExitSupport()
  const view = useChangeSupportMode()
  const canExtend = session?.expires_at !== session?.max_expires_at
  const report = { onError: (error: Error) => toast.error(error.message) }

  return (
    <section
      aria-label={t('Support session')}
      className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b bg-secondary px-4 py-2 text-body-sm text-secondary-foreground"
    >
      <p className="flex-1">
        <strong>{t('Support session')}</strong> · {businessName}
        {session && t(' · {mode} · {left} min left', { mode: MODE_LABELS[session.mode], left: left ?? 0 })}
      </p>
      {session && (
        <div className="flex flex-wrap gap-2">
          {session.mode === 'VIEW' ? (
            <ActButton />
          ) : (
            <Button type="button" size="sm" variant="outline" disabled={view.isPending} onClick={() => view.mutate({ mode: 'VIEW' }, report)}>
              {t('View only')}
            </Button>
          )}
          {canExtend && (
            <Button type="button" size="sm" variant="outline" disabled={extend.isPending} onClick={() => extend.mutate(undefined, report)}>
              {t('30 min more')}
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={exit.isPending}
            onClick={() => exit.mutate(undefined, { ...report, onSuccess: () => leavePage(ENDED_PATH) })}
          >
            {t('Exit')}
          </Button>
        </div>
      )}
    </section>
  )
}

// Writing takes a second reason, kept where the owner reads it
function ActButton() {
  const [isOpen, setIsOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [problem, setProblem] = useState<string>()
  const change = useChangeSupportMode()

  function handleOpenChange(open: boolean) {
    setIsOpen(open)
    if (open) return
    setReason('')
    setProblem(undefined)
    change.reset()
  }

  function submit() {
    if (!reason.trim()) return setProblem(t('Say why.'))
    setProblem(undefined)
    change.mutate({ mode: 'ACT', reason: reason.trim() }, { onSuccess: () => handleOpenChange(false) })
  }

  return (
    <>
      <Button type="button" size="sm" onClick={() => setIsOpen(true)}>
        {t('Switch to act')}
      </Button>
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent>
          <DialogView
            title={t('Make changes?')}
            description={t('What you save is saved as Urpi Support, and the owner is told.')}
            onCancel={() => handleOpenChange(false)}
            error={problem ?? change.error?.message}
            submit={{ label: t('Switch to act'), pendingLabel: t('Switching…'), isPending: change.isPending, onSubmit: submit }}
          >
            <FormField id="support-act-reason" label={t('Reason')} hint={t('The owner reads it')}>
              <Textarea
                id="support-act-reason"
                aria-describedby="support-act-reason-note"
                maxLength={SUPPORT_REASON_MAX_LENGTH}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </FormField>
          </DialogView>
        </DialogContent>
      </Dialog>
    </>
  )
}
