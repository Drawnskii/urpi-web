import { useState } from 'react'

import { SUPPORT_REASON_MAX_LENGTH } from '@/features/support'
import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Button } from '@/shared/components/ui/button'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Textarea } from '@/shared/components/ui/textarea'
import { formatDateTime } from '@/shared/lib'

import { useEndSupportSession, useStartSupport, useSupportLink } from '../api/platform-mutations'
import { SUPPORT_MINUTES, type SupportMinutes, type TenantPage } from '../model/tenants'

// Going into the business's own app to help: start a session here, then open it there
export function SupportPanel({ tenant }: { tenant: TenantPage }) {
  const { tenant_id: tenantId, support_sessions: sessions, support_access_allowed: isAllowed } = tenant
  const link = useSupportLink(tenantId)
  const end = useEndSupportSession(tenantId)
  const error = link.error ?? end.error

  // The tab is opened on the click itself, or the browser blocks it; it gets the address once there is one
  function open(sessionId: string) {
    const tab = window.open('', '_blank')
    if (tab) tab.opener = null
    link.mutate(sessionId, {
      onSuccess: ({ url }) => (tab ? tab.location.replace(url) : window.location.assign(url)),
      onError: () => tab?.close(),
    })
  }

  return (
    <div className="flex flex-col items-start gap-3 text-body-sm">
      {!isAllowed && <p className="text-muted-foreground">The owner approves each visit first.</p>}
      {sessions.length > 0 && (
        <ul className="flex w-full flex-col gap-2">
          {sessions.map((session) => (
            <li key={session.id} className="flex flex-wrap items-center justify-between gap-2">
              <span>
                {session.staff_name} · {session.reason} ·{' '}
                {session.expires_at ? `until ${formatDateTime(session.expires_at)}` : 'waiting for the owner'}
              </span>
              <span className="flex gap-2">
                {session.status === 'ACTIVE' && (
                  <Button type="button" size="sm" disabled={link.isPending} onClick={() => open(session.id)}>
                    Open
                  </Button>
                )}
                <Button type="button" size="sm" variant="outline" disabled={end.isPending} onClick={() => end.mutate(session.id)}>
                  End
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error.message}
        </p>
      )}
      <StartButton tenantId={tenantId} name={tenant.name} />
    </div>
  )
}

function StartButton({ tenantId, name }: { tenantId: string; name: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [minutes, setMinutes] = useState<SupportMinutes>('30')
  const [problem, setProblem] = useState<string>()
  const start = useStartSupport(tenantId)

  function handleOpenChange(open: boolean) {
    setIsOpen(open)
    if (open) return
    setReason('')
    setMinutes('30')
    setProblem(undefined)
    start.reset()
  }

  function submit() {
    if (!reason.trim()) return setProblem('Say why.')
    setProblem(undefined)
    start.mutate({ reason: reason.trim(), minutes: Number(minutes) }, { onSuccess: () => handleOpenChange(false) })
  }

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setIsOpen(true)}>
        Enter as support
      </Button>
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent>
          <DialogView
            title={`Enter ${name} as support?`}
            description="You go in to look. Changing anything takes a second reason there. The owner sees the visit and all of it."
            onCancel={() => handleOpenChange(false)}
            error={problem ?? start.error?.message}
            submit={{ label: 'Start', pendingLabel: 'Starting…', isPending: start.isPending, onSubmit: submit }}
          >
            <FormField id="support-reason" label="Reason" hint="The owner reads it">
              <Textarea
                id="support-reason"
                aria-describedby="support-reason-note"
                maxLength={SUPPORT_REASON_MAX_LENGTH}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </FormField>
            <LabelledSelect id="support-minutes" label="For" value={minutes} onChange={setMinutes} options={SUPPORT_MINUTES} />
          </DialogView>
        </DialogContent>
      </Dialog>
    </>
  )
}
