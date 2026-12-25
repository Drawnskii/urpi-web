import { useQuery } from '@tanstack/react-query'
import { useId, useState, type SubmitEvent } from 'react'

import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { t } from '@/shared/i18n'
import { formatShortDate } from '@/shared/lib'

import { useInviteMember, useRevokeInvitation } from '../api/tenant-mutations'
import { tenantQueries } from '../api/tenant-queries'
import { checkInviteEmail, EMAIL_MAX_LENGTH, roleLabel, type AssignableRole, type Invitation } from '../model/tenant'

interface TeamInvitationsProps {
  memberCount: number
  seats: number | null // the plan's users; null: no limit
  canChange: boolean
}

// Who is invited and hasn't joined, and the form that invites someone else
export function TeamInvitations({ memberCount, seats, canChange }: TeamInvitationsProps) {
  const { data: invitations = [], isError } = useQuery(tenantQueries.invitations())
  // An expired invitation holds no seat
  const taken = memberCount + invitations.filter((invitation) => !invitation.expired).length

  return (
    <div className="flex flex-col gap-3">
      {seats !== null && (
        <p className="text-body-sm text-muted-foreground">
          {t('{taken} of your plan’s {seats} users, invitations included.', { taken, seats })}
        </p>
      )}
      {isError && (
        <p role="alert" className="text-body-sm text-destructive">
          {t('The invitations could not be loaded. Try again.')}
        </p>
      )}
      {invitations.length > 0 && (
        <ul aria-label={t('Invitations')} className="flex flex-col gap-2">
          {invitations.map((invitation) => (
            <InvitationRow key={invitation.invitation_id} invitation={invitation} canChange={canChange} />
          ))}
        </ul>
      )}
      {canChange && <InviteForm />}
    </div>
  )
}

function InvitationRow({ invitation, canChange }: { invitation: Invitation; canChange: boolean }) {
  const { invitation_id: id, email, role, expires_at: expiresAt, expired } = invitation
  const resend = useInviteMember()
  const revoke = useRevokeInvitation()
  const error = resend.error ?? revoke.error

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-dashed p-3">
      <div className="flex min-w-48 flex-1 flex-col">
        <h3 className="truncate text-body font-medium">{email}</h3>
        <p className="text-body-sm text-muted-foreground">
          {t('Invited as {role}.', { role: roleLabel(role).toLowerCase() })}{' '}
          {expired ? t('The link expired.') : t('The link works until {shortDate}.', { shortDate: formatShortDate(expiresAt) })}
          {resend.isSuccess && t(' Sent again.')}
        </p>
      </div>
      {canChange && (
        <div className="flex gap-2">
          <Button
            writes
            type="button"
            variant="outline"
            size="sm"
            aria-label={t('Resend: {email}', { email })}
            disabled={resend.isPending}
            onClick={() => resend.mutate({ email, role })}
          >
            {t('Resend')}
          </Button>
          <Button
            writes
            type="button"
            variant="ghost"
            size="sm"
            aria-label={t('Revoke: {email}', { email })}
            disabled={revoke.isPending}
            onClick={() => revoke.mutate(id)}
          >
            {t('Revoke')}
          </Button>
        </div>
      )}
      {error && (
        <p role="alert" className="w-full text-body-sm text-destructive">
          {error.message}
        </p>
      )}
    </li>
  )
}

const ROLE_OPTIONS: Record<AssignableRole, string> = { MEMBER: roleLabel('MEMBER'), OWNER: roleLabel('OWNER') }

function InviteForm() {
  const id = useId()
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState<string>()
  const [role, setRole] = useState<AssignableRole>('MEMBER')
  const invite = useInviteMember()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const address = email.trim()
    const problem = checkInviteEmail(address)
    setEmailError(problem)
    invite.reset() // what the last one answered
    if (problem) return

    invite.mutate({ email: address, role }, { onSuccess: () => setEmail('') })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col items-start gap-3">
      <div className="flex w-full flex-wrap items-start gap-3">
        <div className="min-w-48 flex-1">
          <FormField id={id} label={t('Invite by email')} error={emailError}>
            <Input
              id={id}
              type="email"
              maxLength={EMAIL_MAX_LENGTH}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? `${id}-note` : undefined}
            />
          </FormField>
        </div>
        <LabelledSelect
          id={`${id}-role`}
          label={t('Role')}
          value={role}
          options={ROLE_OPTIONS}
          onChange={setRole}
          className="w-32"
        />
      </div>
      {invite.error && (
        <p role="alert" className="text-body-sm text-destructive">
          {invite.error.message}
        </p>
      )}
      {invite.isSuccess && (
        <output className="text-body-sm text-muted-foreground">{t('Invitation sent to {email}.', { email: invite.data.email })}</output>
      )}
      <Button type="submit" disabled={invite.isPending}>
        {invite.isPending ? t('Sending…') : t('Send invitation')}
      </Button>
    </form>
  )
}
