import { describe, expect, it } from 'vitest'

import {
  can,
  canOpen,
  describeRoleChange,
  memberFullName,
  memberShortName,
  otherRole,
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
  suspended: false,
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

describe('permissions', () => {
  const templates: UserTenant = { ...pizza, permissions: ['MANAGE_TEMPLATES'] }

  it('allows what the business’s list names, and nothing without a business', () => {
    expect(can(templates, 'MANAGE_TEMPLATES')).toBe(true)
    expect(can(templates, 'MANAGE_TEAM')).toBe(false)
    expect(can(null, 'MANAGE_TEMPLATES')).toBe(false)
  })

  it('opens a restricted page only with its permission', () => {
    expect(canOpen(templates, '/templates')).toBe(true)
    expect(['/business', '/whatsapp'].filter((path) => canOpen(templates, path))).toEqual([])
    expect(canOpen(null, '/templates')).toBe(false)
  })

  it('opens the calendar with appointments or classes, either one', () => {
    expect(canOpen(pizza, '/calendar')).toBe(false)
    expect(canOpen({ ...pizza, modules: ['APPOINTMENTS'] }, '/calendar')).toBe(true)
    expect(canOpen({ ...pizza, modules: ['CLASSES'] }, '/calendar')).toBe(true)
    expect(canOpen(null, '/calendar')).toBe(false)
  })

  it('opens the orders page only with the orders module', () => {
    expect(canOpen(pizza, '/orders')).toBe(true)
    expect(canOpen({ ...pizza, modules: ['APPOINTMENTS'] }, '/orders')).toBe(false)
    expect(canOpen(null, '/orders')).toBe(false)
  })

  it('opens every other page to any member', () => {
    expect(['/chats', '/chats/c1', '/notifications', '/saved-replies'].every((path) => canOpen(pizza, path))).toBe(true)
  })
})

describe('changing a role', () => {
  it('offers the other role', () => {
    expect([otherRole('OWNER'), otherRole('MEMBER')]).toEqual(['MEMBER', 'OWNER'])
  })

  it('says what giving it does, naming whose it is', () => {
    expect(describeRoleChange('OWNER', 'Ana').action).toBe('Make owner')
    expect(describeRoleChange('MEMBER', 'Ana').effect).toMatch(/^Ana will keep chats/)
  })

  it('speaks to the member stepping down', () => {
    expect(describeRoleChange('MEMBER', null).action).toBe('Make member')
    expect(describeRoleChange('MEMBER', null).effect).toMatch(/^You will keep chats/)
  })
})

describe('member names', () => {
  const ana = { member_id: 'm1', role: 'MEMBER' as const, first_name: 'Ana', last_name: 'García' }

  it('names a teammate in full and short, with whatever part they have', () => {
    expect(memberFullName(ana)).toBe('Ana García')
    expect(memberShortName(ana)).toBe('Ana')
    expect(memberShortName({ ...ana, first_name: null })).toBe('García')
    expect(memberFullName({ ...ana, first_name: null, last_name: null })).toBeNull()
    expect(memberShortName({ ...ana, first_name: null, last_name: null })).toBeNull()
  })
})
