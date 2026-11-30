import { useSuspenseQuery } from '@tanstack/react-query'
import { useState, type MouseEvent } from 'react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/shared/components/ui/alert-dialog'
import { Button } from '@/shared/components/ui/button'

import { useChangeMemberRole } from '../api/tenant-mutations'
import { tenantQueries } from '../api/tenant-queries'
import { useCurrentTenant } from '../hooks/use-current-tenant'
import {
  describeRoleChange,
  memberFullName,
  otherRole,
  roleLabel,
  UNNAMED_MEMBER,
  type TenantMember,
} from '../model/tenant'

// The business's people and their roles. An owner makes another one an owner, or a member again
export function TeamList() {
  const { data: members } = useSuspenseQuery(tenantQueries.members())
  const myMemberId = useCurrentTenant()?.member_id
  const hasOneOwner = members.filter((member) => member.role === 'OWNER').length === 1

  return (
    <ul className="flex flex-col gap-2">
      {members.map((member) => (
        <MemberRow
          key={member.member_id}
          member={member}
          isMe={member.member_id === myMemberId}
          isOnlyOwner={hasOneOwner && member.role === 'OWNER'}
        />
      ))}
    </ul>
  )
}

interface MemberRowProps {
  member: TenantMember
  isMe: boolean
  isOnlyOwner: boolean // they can't stop being one
}

function MemberRow({ member, isMe, isOnlyOwner }: MemberRowProps) {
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
      {!isOnlyOwner && <ChangeRoleButton member={member} name={name} isMe={isMe} />}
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

  // Radix closes the dialog on the action's click: wait for the server instead
  function handleConfirm(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault()
    change.mutate({ member_id: member.member_id, role: asked }, { onSuccess: () => setIsOpen(false) })
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" aria-label={`${offered}: ${name}`}>
          {offered}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{action}?</AlertDialogTitle>
          <AlertDialogDescription>{effect}</AlertDialogDescription>
        </AlertDialogHeader>
        {change.isError && (
          <p role="alert" className="text-body-sm text-destructive">
            {change.error.message}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={change.isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={change.isPending} onClick={handleConfirm}>
            {change.isPending ? 'Saving…' : action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
