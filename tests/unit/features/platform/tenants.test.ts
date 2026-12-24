import { describe, expect, it } from 'vitest'

import type { Entitlements } from '@/features/billing'
import { adminRoute } from '@/features/platform/model/location'
import {
  filtersToSearch,
  filterTenants,
  healthFlags,
  parseFilters,
  pilotUntil,
  planLine,
  type TenantRow,
} from '@/features/platform/model/tenants'
import { formatShortDate } from '@/shared/lib'

const SHOP: TenantRow = {
  tenant_id: 't1',
  name: 'Dulce Sabor',
  business_type: 'ORDERS',
  modules: ['ORDERS'],
  created_at: '2026-10-01T00:00:00Z',
  suspended_at: null,
  suspension_reason: null,
  connection: {
    status: 'ACTIVE',
    phone_number: '+593990000001',
    payment_method_ready: true,
    templates_override: null,
    templates_enabled: true,
  },
  agent_messages: 0,
  ai_cost_usd: '0',
  last_activity_at: null,
  failed_sends: 0,
  subscription: null,
  country: 'EC',
  lock: null,
}
const SALON: TenantRow = { ...SHOP, tenant_id: 't2', name: 'Salón Sol', business_type: 'APPOINTMENTS', connection: null }

describe('healthFlags', () => {
  it('says nothing of a business that is fine, or has no number yet', () => {
    expect(healthFlags(SHOP)).toEqual([])
    expect(healthFlags(SALON)).toEqual([])
  })

  it('names what needs a look', () => {
    const connection = { ...SHOP.connection!, payment_method_ready: false }

    expect(healthFlags({ ...SHOP, suspended_at: '2026-10-09T00:00:00Z', connection, failed_sends: 1 })).toEqual([
      'Suspended',
      'No payment method at Meta',
      '1 failed send',
    ])
    expect(healthFlags({ ...SHOP, connection: { ...connection, status: 'DISCONNECTED' } })).toEqual(['Number disconnected'])
    expect(healthFlags({ ...SHOP, connection: { ...connection, status: 'CONNECTING' }, failed_sends: 3 })).toEqual([
      'Connection stuck',
      '3 failed sends',
    ])
  })
})

describe('a locked business', () => {
  const connection = { ...SHOP.connection!, payment_method_ready: false }

  it('says why, once', () => {
    expect(healthFlags({ ...SHOP, connection, lock: 'CARD_NEEDED' })).toEqual(['Read-only: no payment method at Meta'])
    expect(healthFlags({ ...SHOP, lock: 'PLAN_LAPSED' })).toEqual(['Read-only: plan lapsed'])
  })
})

describe('a business’s plan', () => {
  const now = new Date(2026, 11, 24)
  const pilot = { status: 'PILOT', covered_until: new Date(2026, 11, 31, 12).toISOString() } as Entitlements

  it('says where it stands and until when it is covered', () => {
    expect(planLine(null, now)).toBe('No plan')
    expect(planLine(pilot, now)).toBe(`Pilot · ends ${formatShortDate(pilot.covered_until!, now)}`)
    expect(planLine({ ...pilot, status: 'READ_ONLY' }, new Date(2027, 0, 15))).toMatch(/^Read-only · ended .*2026/)
  })

  it('gives a pilot until the end of the day picked, where whoever picks it is', () => {
    expect(new Date(pilotUntil('2026-12-31'))).toEqual(new Date(2026, 11, 31, 23, 59, 59))
  })
})

describe('filterTenants', () => {
  const names = (filters: Parameters<typeof filterTenants>[1], rows = [SHOP, SALON]) =>
    filterTenants(rows, filters).map((row) => row.name)

  it('searches the name, without minding case', () => {
    expect(names({ q: ' dulce ' })).toEqual(['Dulce Sabor'])
  })

  it('narrows by type and by the number', () => {
    expect(names({ type: 'APPOINTMENTS' })).toEqual(['Salón Sol'])
    expect(names({ connection: 'NONE' })).toEqual(['Salón Sol'])
    expect(names({ connection: 'ACTIVE' })).toEqual(['Dulce Sabor'])
  })

  it('shows those that need attention, or the suspended ones', () => {
    const rows = [{ ...SHOP, failed_sends: 2 }, { ...SALON, suspended_at: '2026-10-09T00:00:00Z' }]

    expect(names({ show: 'attention' }, rows)).toEqual(['Dulce Sabor', 'Salón Sol'])
    expect(names({ show: 'suspended' }, rows)).toEqual(['Salón Sol'])
  })
})

describe('the filters in the address', () => {
  it('are written and read back', () => {
    const filters = { q: 'sol', connection: 'NONE' as const }

    expect(filtersToSearch(filters)).toBe('?q=sol&connection=NONE')
    expect(parseFilters(new URLSearchParams(filtersToSearch(filters)))).toEqual(filters)
  })

  it('drop a value nobody offers', () => {
    expect(parseFilters(new URLSearchParams('?type=SHOES&show=everything&connection=NONE'))).toEqual({ connection: 'NONE' })
  })

  it('leave nothing behind when there are none', () => {
    expect(filtersToSearch({})).toBe('')
    expect(parseFilters(new URLSearchParams('?error=sign_in_failed'))).toEqual({})
  })
})

describe('adminRoute', () => {
  it('tells the pages apart, and anything else is the list', () => {
    expect(adminRoute('/')).toEqual({ page: 'tenants' })
    expect(adminRoute('/signed-out')).toEqual({ page: 'tenants' })
    expect(adminRoute('/tenants/abc')).toEqual({ page: 'tenant', tenantId: 'abc' })
    expect(adminRoute('/stats')).toEqual({ page: 'stats' })
    expect(adminRoute('/audit')).toEqual({ page: 'audit' })
  })
})
