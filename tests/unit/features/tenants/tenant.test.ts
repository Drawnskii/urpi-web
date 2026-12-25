import { describe, expect, it } from 'vitest'

import {
  can,
  canOpen,
  checkBusinessDetails,
  COUNTRIES,
  DEFAULT_COUNTRY,
  checkInviteEmail,
  describeRoleChange,
  isSupport,
  memberFullName,
  memberShortName,
  otherRole,
  roleLabel,
  signalsClient,
  teamOf,
  tenantInitial,
  type UserTenant,
} from '@/features/tenants/model/tenant'

const pizza: UserTenant = {
  tenant_id: 'tenant-1',
  name: '  panadería Lupita',
  country: 'EC',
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

  it('opens billing to the owner, never to a support visit', () => {
    const owner: UserTenant = { ...pizza, permissions: ['MANAGE_BILLING'] }

    expect(['/billing', '/billing/return'].every((path) => canOpen(owner, path))).toBe(true)
    expect(canOpen(pizza, '/billing')).toBe(false)
    expect(canOpen({ ...owner, role: 'SUPPORT' }, '/billing')).toBe(false)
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

describe('inviting', () => {
  it('stops only what is plainly not an email address', () => {
    expect(checkInviteEmail('ana+shop@example.com.ec')).toBeUndefined()
    for (const wrong of ['', 'ana', 'ana@example', 'ana @example.com']) expect(checkInviteEmail(wrong)).toMatch(/email address/)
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

describe('a support visit', () => {
  const visit: UserTenant = { ...pizza, role: 'SUPPORT' }

  it('is named so, and has no alerts of its own to open', () => {
    expect([roleLabel('SUPPORT'), isSupport(visit), isSupport(pizza), isSupport(null)]).toEqual([
      'Urpi Support',
      true,
      false,
      false,
    ])
    expect([canOpen(visit, '/notifications'), canOpen(pizza, '/notifications'), canOpen(visit, '/chats')]).toEqual([
      false,
      true,
      true,
    ])
  })

  it('tells no client it read or is typing, and neither does a suspended business', () => {
    expect([signalsClient(pizza), signalsClient(visit), signalsClient({ ...pizza, suspended: true })]).toEqual([
      true,
      false,
      false,
    ])
  })

  it('is not one of the team, and neither is someone removed', () => {
    const member = { member_id: 'm1', role: 'MEMBER', first_name: 'Ana', last_name: null } as const
    const support = { member_id: 's1', role: 'SUPPORT', first_name: 'Urpi Support', last_name: null } as const
    const removed = { member_id: 'm2', role: 'REMOVED', first_name: 'Luis', last_name: null } as const

    expect(teamOf([member, support, removed])).toEqual([member])
  })
})

describe('COUNTRIES', () => {
  it('names each country, in name order, Ecuador among them', () => {
    const names = Object.values(COUNTRIES)

    expect(COUNTRIES[DEFAULT_COUNTRY]).toBe('Ecuador')
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
    expect(Object.entries(COUNTRIES).filter(([code, name]) => code === name)).toEqual([])
  })
})

describe('checkBusinessDetails', () => {
  it('takes a name and a time zone the browser knows', () => {
    expect(checkBusinessDetails({ name: 'La Espiga', timezone: 'America/Guayaquil', country: 'EC' })).toEqual({})
    expect(checkBusinessDetails({ name: 'La Espiga', timezone: 'UTC', country: 'EC' })).toEqual({})
  })

  it('says which of the two is wrong', () => {
    const errors = checkBusinessDetails({ name: '  ', timezone: 'Mars/Olympus', country: 'EC' })

    expect(Object.keys(errors).sort()).toEqual(['name', 'timezone'])
  })
})
