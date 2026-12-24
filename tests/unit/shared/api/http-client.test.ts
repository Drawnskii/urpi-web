import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ApiError } from '@/shared/api/api-error'
import { configureHttp, http, streamUrl } from '@/shared/api/http-client'

function respond(status: number, body?: unknown) {
  return vi.fn<typeof fetch>(async () => new Response(body === undefined ? null : JSON.stringify(body), { status }))
}

describe('http', () => {
  let onUnauthorized: ReturnType<typeof vi.fn<() => void>>

  beforeEach(() => {
    onUnauthorized = vi.fn<() => void>()
    configureHttp({ getHeaders: () => ({ 'X-Tenant-ID': 'tenant-1' }), onUnauthorized })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('calls onUnauthorized on a 401, then throws the ApiError', async () => {
    vi.stubGlobal('fetch', respond(401, { detail: 'not signed in', error: 'InvalidSessionError' }))

    const call = http('/chats')

    await expect(call).rejects.toMatchObject({ status: 401, code: 'InvalidSessionError' })
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('answers a file as a Blob, and its refusal as the ApiError', async () => {
    vi.stubGlobal('fetch', respond(200, { rows: 1 }))
    await expect(http<Blob>('/business/export', { asFile: true })).resolves.toBeInstanceOf(Blob)

    vi.stubGlobal('fetch', respond(403, { detail: 'no', error: 'SupportNotAllowedError' }))
    await expect(http('/business/export', { asFile: true })).rejects.toMatchObject({ code: 'SupportNotAllowedError' })
  })

  it('leaves a 401 to the caller when it opts out', async () => {
    vi.stubGlobal('fetch', respond(401, { detail: 'not signed in', error: 'InvalidSessionError' }))

    await expect(http('/auth/me', { skipUnauthorizedHandler: true })).rejects.toBeInstanceOf(ApiError)
    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it('never calls onUnauthorized for other errors', async () => {
    vi.stubGlobal('fetch', respond(404, { detail: 'gone', error: 'TenantNotFoundError' }))

    await expect(http('/chats')).rejects.toMatchObject({ status: 404 })
    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it('sends the default headers, and never the option to fetch', async () => {
    const fetchMock = respond(200, [])
    vi.stubGlobal('fetch', fetchMock)

    await http('/auth/me', { skipUnauthorizedHandler: true })

    const init = fetchMock.mock.calls[0][1] as RequestInit
    expect(init.headers).toMatchObject({ 'X-Tenant-ID': 'tenant-1' })
    expect(init.credentials).toBe('include') // the API may be on another host than the app
    expect(init).not.toHaveProperty('skipUnauthorizedHandler')
  })

  it('sends a FormData as it is, with no Content-Type of ours: the browser adds the boundary', async () => {
    const fetchMock = respond(202, {})
    vi.stubGlobal('fetch', fetchMock)
    const form = new FormData()
    form.set('title', 'Menu')

    await http('/knowledge/sources', { method: 'POST', body: form })

    const init = fetchMock.mock.calls[0][1] as RequestInit
    expect(init.body).toBe(form)
    expect(init.headers).not.toHaveProperty('Content-Type')
  })

  it('sends any other body as JSON', async () => {
    const fetchMock = respond(200, {})
    vi.stubGlobal('fetch', fetchMock)

    await http('/clients', { method: 'POST', body: { name: 'Ana' } })

    const init = fetchMock.mock.calls[0][1] as RequestInit
    expect(init.body).toBe('{"name":"Ana"}')
    expect(init.headers).toMatchObject({ 'Content-Type': 'application/json' })
  })

  it('repeats the key of an array param and drops the empty ones', async () => {
    const fetchMock = respond(200, [])
    vi.stubGlobal('fetch', fetchMock)

    await http('/chats', { params: { client_ids: ['a', 'b'], latest_per_client: true, after_id: undefined } })

    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/chats\?client_ids=a&client_ids=b&latest_per_client=true$/)
  })
})

describe('streamUrl', () => {
  it('adds the stream params and drops the empty ones', () => {
    configureHttp({ getHeaders: () => ({}), getStreamParams: () => ({ tenant_id: 'tenant-1', member_id: undefined }) })

    expect(streamUrl('/events')).toMatch(/\/events\?tenant_id=tenant-1$/)
  })

  it('has no query string without a business', () => {
    configureHttp({ getHeaders: () => ({}), getStreamParams: () => ({ tenant_id: null }) })

    expect(streamUrl('/events')).toMatch(/\/events$/)
  })
})
