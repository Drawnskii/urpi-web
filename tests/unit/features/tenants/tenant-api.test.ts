import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { tenantApi } from '@/features/tenants/api/tenant-api'
import { configureHttp } from '@/shared/api/http-client'

const PIZZA = { tenant_id: 'tenant-1', name: 'Pizza', member_id: 'member-1', role: 'OWNER' }

describe('tenantApi', () => {
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>

  beforeEach(() => {
    configureHttp({ getHeaders: () => ({}) })
    fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify(PIZZA), { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('lists the user’s businesses with GET /tenants', async () => {
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify([PIZZA]), { status: 200 }))

    expect(await tenantApi.list()).toEqual([PIZZA])
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/tenants$/)
  })

  it('lists the current business’s members with GET /members', async () => {
    const ana = { member_id: 'member-1', role: 'OWNER', first_name: 'Ana', last_name: null }
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify([ana]), { status: 200 }))

    expect(await tenantApi.members()).toEqual([ana])
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/members$/)
  })

  it('changes a member’s role with PUT /members/{member_id}/role', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }))

    await tenantApi.changeMemberRole({ member_id: 'member-2', role: 'OWNER' })

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toMatch(/\/members\/member-2\/role$/)
    expect(init.method).toBe('PUT')
    expect(JSON.parse(init.body as string)).toEqual({ role: 'OWNER' })
  })

  it('removes a member and takes back an invitation with DELETE', async () => {
    fetchMock.mockImplementation(async () => new Response(null, { status: 204 }))

    await tenantApi.removeMember('member-2')
    await tenantApi.revokeInvitation('invitation-1')

    const calls = fetchMock.mock.calls as [string, RequestInit][]
    expect(calls.map(([url, init]) => `${init.method} ${new URL(url, 'http://api').pathname}`)).toEqual([
      expect.stringMatching(/^DELETE .*\/members\/member-2$/),
      expect.stringMatching(/^DELETE .*\/invitations\/invitation-1$/),
    ])
  })

  it('invites by email with a role, and accepts with the link’s token in the body', async () => {
    await tenantApi.invite({ email: 'ana@example.com', role: 'MEMBER' })
    await tenantApi.acceptInvitation('secret-token')

    const [[inviteUrl, invite], [acceptUrl, accept]] = fetchMock.mock.calls as [string, RequestInit][]
    expect(inviteUrl).toMatch(/\/invitations$/)
    expect(JSON.parse(invite.body as string)).toEqual({ email: 'ana@example.com', role: 'MEMBER' })
    expect(acceptUrl).toMatch(/\/invitations\/accept$/)
    expect(JSON.parse(accept.body as string)).toEqual({ token: 'secret-token' })
  })

  it('adds a business with its name, time zone, country and kind, never an owner', async () => {
    const input = { name: 'Pizza', timezone: 'America/Guayaquil', country: 'EC', business_type: 'ORDERS' as const }

    expect(await tenantApi.add(input)).toEqual(PIZZA)

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toMatch(/\/tenants$/)
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body as string)).toEqual(input)
  })

  it('changes the current business’s type with PUT /business/type', async () => {
    await tenantApi.changeBusinessType('CLASSES')

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toMatch(/\/business\/type$/)
    expect(init.method).toBe('PUT')
    expect(JSON.parse(init.body as string)).toEqual({ business_type: 'CLASSES' })
  })

  it('switches a module with PUT /business/modules/{module}', async () => {
    await tenantApi.switchBusinessModule({ module: 'ORDERS', enabled: false })

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toMatch(/\/business\/modules\/ORDERS$/)
    expect(init.method).toBe('PUT')
    expect(JSON.parse(init.body as string)).toEqual({ enabled: false })
  })
})
