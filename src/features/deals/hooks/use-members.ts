import { useQuery } from '@tanstack/react-query'

import { memberFullName, memberShortName, tenantQueries, UNNAMED_MEMBER, type TenantMember } from '@/features/tenants'

// The business's members by id, for who owns a deal and who left a line. Not suspense: a card shows at once, and
// its owner's name when the team arrives
export function useMembers() {
  const { data: members } = useQuery(tenantQueries.members())
  const byId = new Map((members ?? []).map((member) => [member.member_id, member]))

  return {
    members: members ?? ([] as TenantMember[]),
    // "Ana": for a card; null for no owner
    shortName: (memberId: string | null) => {
      if (memberId === null) return null
      const member = byId.get(memberId)
      return member ? (memberShortName(member) ?? UNNAMED_MEMBER) : UNNAMED_MEMBER
    },
    // "Ana García": for a line of the timeline
    fullName: (memberId: string | null) => {
      const member = memberId === null ? undefined : byId.get(memberId)
      return (member && memberFullName(member)) ?? UNNAMED_MEMBER
    },
  }
}
