import { describe, expect, it } from 'vitest'

import {
  memberFullName,
  memberShortName,
  roleLabel,
  tenantInitial,
  type UserTenant,
} from '@/features/tenants/model/tenant'

const pizza: UserTenant = {
  tenant_id: 'tenant-1',
  name: '  panadería Lupita',
  member_id: 'member-1',
  role: 'MEMBER',
  permissions: [],
  business_type: 'ORDERS',
  modules: ['ORDERS'],
}

describe('tenant labels', () => {
  it('says the role in words', () => {
    expect(roleLabel('OWNER')).toBe('Owner')
    expect(roleLabel('MEMBER')).toBe('Member')
  })

  it('stands in for a logo with the name’s first letter, uppercase', () => {
    expect(tenantInitial(pizza)).toBe('P')
  })
})

describe('member names', () => {
  it('names a teammate in full and short, with whatever part they have', () => {
    expect(memberFullName({ member_id: 'm1', first_name: 'Ana', last_name: 'García' })).toBe('Ana García')
    expect(memberShortName({ member_id: 'm1', first_name: 'Ana', last_name: 'García' })).toBe('Ana')
    expect(memberShortName({ member_id: 'm1', first_name: null, last_name: 'García' })).toBe('García')
    expect(memberFullName({ member_id: 'm1', first_name: null, last_name: null })).toBeNull()
    expect(memberShortName({ member_id: 'm1', first_name: null, last_name: null })).toBeNull()
  })
})
