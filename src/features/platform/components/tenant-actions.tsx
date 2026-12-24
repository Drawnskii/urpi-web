import { useQuery } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'

import { roleLabel } from '@/features/tenants'
import { DatePicker } from '@/shared/components/date-picker'
import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from '@/shared/components/ui/alert-dialog'
import { Button } from '@/shared/components/ui/button'
import { Textarea } from '@/shared/components/ui/textarea'
import { toLocalDay } from '@/shared/lib'

import { useTenantAction } from '../api/platform-mutations'
import { platformQueries } from '../api/platform-queries'
import { FEATURE_LABELS } from '../model/config'
import { moveWarnings } from '../model/plans'
import { pilotUntil, SUSPENSION_REASON_MAX_LENGTH, type TenantAction, type TenantPage } from '../model/tenants'

interface ActionButtonProps {
  tenantId: string
  label: string // the button's, and the confirmation's
  'aria-label'?: string // the button's, where several read the same
  title: string
  description: ReactNode
  destructive?: boolean
  action: () => TenantAction | string // or why it can't be done yet
  children?: ReactNode // the dialog's fields
  onClose?: () => void
}

// One action on a business: a button that asks first. The dialog stays open until the server confirms, or
// shows why not
function ActionButton({ tenantId, label, 'aria-label': ariaLabel, title, description, destructive, action, children, onClose }: ActionButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [problem, setProblem] = useState<string>()
  const act = useTenantAction(tenantId)

  function handleOpenChange(open: boolean) {
    setIsOpen(open)
    if (open) return
    act.reset()
    setProblem(undefined)
    onClose?.()
  }

  function submit() {
    const wanted = action()
    if (typeof wanted === 'string') return setProblem(wanted)
    setProblem(undefined)
    act.mutate(wanted, { onSuccess: () => handleOpenChange(false) })
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant={destructive ? 'destructive' : 'outline'} size="sm" aria-label={ariaLabel}>
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <DialogView
          alert
          title={title}
          description={description}
          onCancel={() => handleOpenChange(false)}
          error={problem ?? act.error?.message}
          submit={{ label, pendingLabel: 'Working…', isPending: act.isPending, destructive, onSubmit: submit }}
        >
          {children}
        </DialogView>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function SuspendButton({ tenantId, name }: { tenantId: string; name: string }) {
  const [reason, setReason] = useState('')

  return (
    <ActionButton
      tenantId={tenantId}
      label="Suspend"
      title={`Suspend ${name}?`}
      description="For abuse. Its people can still sign in and read, but nothing is saved or sent, and Urpi stops answering. Client messages are still received."
      destructive
      action={() => (reason.trim() ? { kind: 'suspend', reason: reason.trim() } : 'Say why.')}
      onClose={() => setReason('')}
    >
      <FormField id="suspension-reason" label="Reason" hint="Kept in the audit log">
        <Textarea
          id="suspension-reason"
          aria-describedby="suspension-reason-note"
          maxLength={SUSPENSION_REASON_MAX_LENGTH}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </FormField>
    </ActionButton>
  )
}

// The plans staff may put a business on, those off sale too but not those sold by contact, and the one picked
function usePlanChoice(tenant: TenantPage) {
  const { data: plans = [] } = useQuery(platformQueries.plans())
  const own = tenant.subscription?.plan?.code ?? ''
  const [code, setCode] = useState(own)
  return {
    code,
    setCode,
    reset: () => setCode(own),
    picked: plans.find((plan) => plan.code === code),
    options: Object.fromEntries(plans.filter((plan) => !plan.contact_only).map((plan) => [plan.code, plan.name])),
  }
}

// Now and without charging
function ChangePlanButton({ tenant }: { tenant: TenantPage }) {
  const choice = usePlanChoice(tenant)
  const { members, invitations, connection } = tenant
  const people = members.length + invitations.filter((invitation) => !invitation.expired).length
  const warnings = choice.picked ? moveWarnings(choice.picked, people, Boolean(connection?.payment_method_ready)) : []

  return (
    <ActionButton
      tenantId={tenant.tenant_id}
      label="Change plan"
      title={`Change ${tenant.name}'s plan?`}
      description="It has the new plan at once, and nothing is charged. A downgrade it paid ahead is dropped."
      action={() => (choice.code ? { kind: 'plan', plan: choice.code } : 'Pick a plan.')}
      onClose={choice.reset}
    >
      <LabelledSelect id="tenant-plan" label="Plan" value={choice.code} options={choice.options} onChange={choice.setCode} />
      {warnings.map((line) => (
        <p key={line} className="text-body-sm text-destructive">
          {line}
        </p>
      ))}
    </ActionButton>
  )
}

// Gives a pilot or moves its end (D-12). Not offered while the business pays
function PilotButton({ tenant }: { tenant: TenantPage }) {
  const [day, setDay] = useState('')
  const choice = usePlanChoice(tenant)
  const running = tenant.subscription?.status === 'PILOT'
  const label = running ? 'Move pilot end' : 'Give a pilot'
  // A past day ends a running pilot; given to a business without a plan, it would leave it read-only at once
  const [today] = useState(() => toLocalDay(new Date().toISOString()))

  return (
    <ActionButton
      tenantId={tenant.tenant_id}
      label={label}
      title={`${label}: ${tenant.name}`}
      description={`Free until the end of the day you pick.${running ? ' A day already past ends the pilot now.' : ''}`}
      action={() => {
        if (!choice.code) return 'Pick a plan.'
        return day ? { kind: 'pilot', until: pilotUntil(day), plan: choice.code } : 'Pick a day.'
      }}
      onClose={() => {
        setDay('')
        choice.reset()
      }}
    >
      <LabelledSelect id="pilot-plan" label="Plan" value={choice.code} options={choice.options} onChange={choice.setCode} />
      <FormField id="pilot-until" label="Free until">
        <DatePicker id="pilot-until" value={day} onChange={setDay} min={running ? undefined : today} />
      </FormField>
    </ActionButton>
  )
}

// Who was asked to join and hasn't: staff can send an invitation again, never make one
export function PendingInvitations({ tenant }: { tenant: TenantPage }) {
  if (tenant.invitations.length === 0) return null

  return (
    <ul aria-label="Invitations" className="flex flex-col gap-2 border-t pt-3 text-body-sm">
      {tenant.invitations.map(({ invitation_id: invitationId, email, role, expired }) => (
        <li key={invitationId} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span>{email}</span>
          <span className="text-muted-foreground">
            Invited as {roleLabel(role).toLowerCase()}
            {expired && ', link expired'}
          </span>
          {/* Nothing is sent for a suspended business */}
          {!tenant.suspended_at && (
            <ActionButton
              tenantId={tenant.tenant_id}
              label="Resend"
              aria-label={`Resend: ${email}`}
              title={`Send ${email} the invitation again?`}
              description="They get a new link, and the one sent before stops working."
              action={() => ({ kind: 'resend-invitation', invitationId })}
            />
          )}
        </li>
      ))}
    </ul>
  )
}

// Template sending: the other two of on, off and following Meta
const TEMPLATE_CHOICES = [
  { enabled: true, label: 'Force templates on', text: 'Templates send even if Meta shows no payment method.' },
  { enabled: false, label: 'Force templates off', text: 'No template can be sent until this is changed.' },
  { enabled: null, label: 'Templates follow Meta', text: 'They send while there is a payment method at Meta.' },
]

// What staff can do to this business now: only what applies to it
export function TenantActions({ tenant }: { tenant: TenantPage }) {
  const { tenant_id: tenantId, name, connection } = tenant

  return (
    <ul className="flex-row flex-wrap gap-2" aria-label="Actions">
      <li>
        {tenant.suspended_at ? (
          <ActionButton tenantId={tenantId} label="Reactivate" title={`Reactivate ${name}?`} description="Its people can write and send again. What was skipped or refused stays so." action={() => ({ kind: 'reactivate' })} />
        ) : (
          <SuspendButton tenantId={tenantId} name={name} />
        )}
      </li>
      {tenant.subscription?.status !== 'ACTIVE' && (
        <li>
          <PilotButton tenant={tenant} />
        </li>
      )}
      {tenant.subscription?.status && (
        <li>
          <ChangePlanButton tenant={tenant} />
        </li>
      )}
      {tenant.agent_mode !== 'OFF' && (
        <li>
          <ActionButton tenantId={tenantId} label="Turn agent off" title={`Turn off ${name}'s agent?`} description="Urpi stops answering its chats. The owner can turn it on again." action={() => ({ kind: 'agent-off' })} />
        </li>
      )}
      {connection &&
        connection.status !== 'DISCONNECTED' &&
        TEMPLATE_CHOICES.filter(({ enabled }) => enabled !== connection.templates_override).map(({ enabled, label, text }) => (
          <li key={label}>
            <ActionButton tenantId={tenantId} label={label} title={`${label}?`} description={text} action={() => ({ kind: 'templates', enabled })} />
          </li>
        ))}
      {connection?.status === 'ACTIVE' && (
        <li>
          <ActionButton tenantId={tenantId} label="Re-sync templates" title="Read the templates from Meta?" description="Their status is brought up to what Meta says now." action={() => ({ kind: 'sync-templates' })} />
        </li>
      )}
      {tenant.features.flatMap(({ flag, enabled, switched }) => {
        const { label, text } = FEATURE_LABELS[flag] ?? { label: flag, text: '' }
        const choices = [
          { enabled: !enabled, name: `${enabled ? 'Turn off' : 'Turn on'} ${label.toLowerCase()}`, what: enabled ? `${text} It stops until it is turned on again.` : text },
          ...(switched ? [{ enabled: null, name: `${label} follow the default`, what: 'Staff’s switch is removed: it has what every business has.' }] : []),
        ]
        return choices.map((choice) => (
          <li key={`${flag}-${choice.name}`}>
            <ActionButton tenantId={tenantId} label={choice.name} title={`${choice.name}?`} description={choice.what} action={() => ({ kind: 'feature', flag, enabled: choice.enabled })} />
          </li>
        ))
      })}
      {connection?.status === 'CONNECTING' && (
        <li>
          <ActionButton tenantId={tenantId} label="Retry connection" title="Retry the connection?" description="Subscribes and registers the number again with Meta." action={() => ({ kind: 'retry-connection' })} />
        </li>
      )}
    </ul>
  )
}
