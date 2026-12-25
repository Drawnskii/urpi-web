import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from '@/shared/components/ui/alert-dialog'
import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

import { useChangeMemberRole, useRemoveMember } from '../api/tenant-mutations'
import { tenantQueries } from '../api/tenant-queries'
import { useCurrentTenant } from '../hooks/use-current-tenant'
import {
  describeRoleChange,
  isSupport,
  memberFullName,
  otherRole,
  roleLabel,
  teamOf,
  UNNAMED_MEMBER,
  type TenantMember,
} from '../model/tenant'
import { TeamInvitations } from './team-invitations'

// The business's people, their roles and who is invited. An owner makes another one an owner, or a member again,
// removes them, and invites more, as many as the plan's seats allow
export function TeamList({ seats }: { seats: number | null }) {
  const { data: everyone } = useSuspenseQuery(tenantQueries.members())
  const members = teamOf(everyone)
  const tenant = useCurrentTenant()
  const myMemberId = tenant?.member_id
  const hasOneOwner = members.filter((member) => member.role === 'OWNER').length === 1
  const canChange = !isSupport(tenant) // the team stays the owners'

  return (
    <div className="flex flex-col gap-4">
      <ul aria-label={t('Members')} className="flex flex-col gap-2">
        {members.map((member) => (
          <MemberRow
            key={member.member_id}
            member={member}
            isMe={member.member_id === myMemberId}
            isOnlyOwner={hasOneOwner && member.role === 'OWNER'}
            canChange={canChange}
          />
        ))}
      </ul>
      <TeamInvitations memberCount={members.length} seats={seats} canChange={canChange} />
    </div>
  )
}

interface MemberRowProps {
  member: TenantMember
  isMe: boolean
  isOnlyOwner: boolean // they can't stop being one
  canChange: boolean
}

function MemberRow({ member, isMe, isOnlyOwner, canChange }: MemberRowProps) {
  const name = memberFullName(member) ?? UNNAMED_MEMBER

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border p-3">
      <div className="flex min-w-48 flex-1 flex-col">
        <h3 className="truncate text-body font-medium">
          {name}
          {isMe && t(' (you)')}
        </h3>
        <p className="text-body-sm text-muted-foreground">
          {roleLabel(member.role)}
          {isOnlyOwner && '. A business keeps at least one owner.'}
        </p>
      </div>
      {canChange && (
        <div className="flex gap-2">
          {!isOnlyOwner && <ChangeRoleButton member={member} name={name} isMe={isMe} />}
          {!isMe && <RemoveButton member={member} name={name} />}
        </div>
      )}
    </li>
  )
}

function ChangeRoleButton({ member, name, isMe }: { member: TenantMember; name: string; isMe: boolean }) {
  const change = useChangeMemberRole()
  const other = otherRole(member.role)
  // What the dialog asks, taken on opening: the list read again changes member.role while it's on screen
  const [asked, setAsked] = useState(other)
  const { action, effect } = describeRoleChange(asked, isMe ? null : name)

  return (
    <ConfirmButton
      offered={describeRoleChange(other, null).action}
      name={name}
      action={action}
      effect={effect}
      pendingLabel={t('Saving…')}
      request={change}
      onOpen={() => setAsked(other)}
      onConfirm={(close) => change.mutate({ member_id: member.member_id, role: asked }, { onSuccess: close })}
    />
  )
}

function RemoveButton({ member, name }: { member: TenantMember; name: string }) {
  const remove = useRemoveMember()

  return (
    <ConfirmButton
      offered={t('Remove')}
      name={name}
      action={t('Remove from team')}
      effect={t('{name} will no longer open this business. What they wrote keeps their name.', { name })}
      pendingLabel={t('Removing…')}
      destructive
      request={remove}
      onConfirm={(close) => remove.mutate(member.member_id, { onSuccess: close })}
    />
  )
}

interface ConfirmButtonProps {
  offered: string // on the button
  name: string // whose, for its accessible name
  action: string // what the dialog asks and does
  effect: string
  pendingLabel: string
  destructive?: boolean
  request: { error: Error | null; isPending: boolean; reset: () => void }
  onOpen?: () => void
  onConfirm: (close: () => void) => void
}

// Asks first; the dialog stays open until the server confirms, or shows why not
function ConfirmButton(props: ConfirmButtonProps) {
  const { offered, name, action, effect, pendingLabel, destructive, request, onOpen, onConfirm } = props
  const [isOpen, setIsOpen] = useState(false)

  function handleOpenChange(open: boolean) {
    setIsOpen(open)
    if (open) onOpen?.()
    else request.reset()
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" aria-label={`${offered}: ${name}`}>
          {offered}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <DialogView
          alert
          title={`${action}?`}
          description={effect}
          onCancel={() => handleOpenChange(false)}
          error={request.error?.message}
          submit={{
            label: action,
            pendingLabel,
            destructive,
            isPending: request.isPending,
            onSubmit: () => onConfirm(() => setIsOpen(false)),
          }}
        />
      </AlertDialogContent>
    </AlertDialog>
  )
}
