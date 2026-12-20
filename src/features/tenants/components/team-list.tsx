import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from '@/shared/components/ui/alert-dialog'
import { Button } from '@/shared/components/ui/button'

import { useChangeMemberRole } from '../api/tenant-mutations'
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

// The business's people and their roles. An owner makes another one an owner, or a member again
export function TeamList() {
  const { data: everyone } = useSuspenseQuery(tenantQueries.members())
  const members = teamOf(everyone)
  const tenant = useCurrentTenant()
  const myMemberId = tenant?.member_id
  const hasOneOwner = members.filter((member) => member.role === 'OWNER').length === 1

  return (
    <ul className="flex flex-col gap-2">
      {members.map((member) => (
        <MemberRow
          key={member.member_id}
          member={member}
          isMe={member.member_id === myMemberId}
          isOnlyOwner={hasOneOwner && member.role === 'OWNER'}
          canChange={!isSupport(tenant)} // roles stay the owners'
        />
      ))}
    </ul>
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
    <li className="flex items-center gap-3 rounded-lg border p-3">
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="truncate text-body font-medium">
          {name}
          {isMe && ' (you)'}
        </h3>
        <p className="text-body-sm text-muted-foreground">
          {roleLabel(member.role)}
          {isOnlyOwner && '. A business keeps at least one owner.'}
        </p>
      </div>
      {canChange && !isOnlyOwner && <ChangeRoleButton member={member} name={name} isMe={isMe} />}
    </li>
  )
}

// Asks first; the dialog stays open until the server confirms, or shows why not
function ChangeRoleButton({ member, name, isMe }: { member: TenantMember; name: string; isMe: boolean }) {
  const [isOpen, setIsOpen] = useState(false)
  const change = useChangeMemberRole()
  const other = otherRole(member.role)
  // What the dialog asks, taken on opening: the list read again changes member.role while it's on screen
  const [asked, setAsked] = useState(other)
  const { action, effect } = describeRoleChange(asked, isMe ? null : name)
  const offered = describeRoleChange(other, null).action

  function handleOpenChange(open: boolean) {
    setIsOpen(open)
    if (open) setAsked(other)
    else change.reset()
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
          error={change.error?.message}
          submit={{
            label: action,
            pendingLabel: 'Saving…',
            isPending: change.isPending,
            onSubmit: () => change.mutate({ member_id: member.member_id, role: asked }, { onSuccess: () => setIsOpen(false) }),
          }}
        />
      </AlertDialogContent>
    </AlertDialog>
  )
}
