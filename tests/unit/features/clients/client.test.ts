import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { clientApi } from '@/features/clients/api/client-api'
import { addTag, CLIENT_TAG_MAX_LENGTH, CLIENT_TAGS_MAX, clientLabel, isE164 } from '@/features/clients/model/client'
import { configureHttp } from '@/shared/api/http-client'

describe('client labels and numbers', () => {
  it('names a client by who they are, else their number', () => {
    expect(clientLabel({ display_name: 'Ana López', phone_number: '+593978944392' })).toBe('Ana López')
    expect(clientLabel({ display_name: null, phone_number: '+593978944392' })).toBe('+593978944392')
  })

  it('takes E.164 numbers only: a plus, a country code and 8 to 15 digits', () => {
    expect(isE164('+593978944392')).toBe(true)
    expect(isE164(' +5215512345678 ')).toBe(true)
    for (const number of ['0978944392', '+0123456789', '+59397', '+5939789443921234', '593978944392', '+593 978 944 392']) {
      expect(isE164(number), number).toBe(false)
    }
  })
})

describe('clientApi', () => {
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>

  beforeEach(() => {
    configureHttp({ getHeaders: () => ({}) })
    fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify([]), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('finds clients by search, a page at a time', async () => {
    await clientApi.find({ search: 'mar', limit: 20 })

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/clients\?search=mar&limit=20$/)
  })

  it('lists the tags', async () => {
    await clientApi.listTags()

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/clients\/tags$/)
  })

  it('adds a prospect with POST /clients', async () => {
    await clientApi.add({ phone_number: '+593978944392', first_name: 'Marta' })

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toMatch(/\/clients$/)
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body as string)).toEqual({ phone_number: '+593978944392', first_name: 'Marta' })
  })

  it('reads one client', async () => {
    await clientApi.get('c1')

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/clients\/c1$/)
  })

  it('renames with PUT /clients/{id}/name', async () => {
    await clientApi.rename('c1', { first_name: 'Ana', last_name: null })

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toMatch(/\/clients\/c1\/name$/)
    expect(init.method).toBe('PUT')
    expect(JSON.parse(init.body as string)).toEqual({ first_name: 'Ana', last_name: null })
  })

  it('replaces tags and notes whole with PUT /clients/{id}/profile', async () => {
    await clientApi.changeProfile('c1', { tags: ['vip'], notes: null })

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toMatch(/\/clients\/c1\/profile$/)
    expect(init.method).toBe('PUT')
    expect(JSON.parse(init.body as string)).toEqual({ tags: ['vip'], notes: null })
  })
})

describe('addTag', () => {
  it('adds a tag trimmed, after the others', () => {
    expect(addTag(['vip'], '  cakes ')).toEqual({ tags: ['vip', 'cakes'] })
  })

  it('keeps one per spelling, as the backend does, and says nothing', () => {
    const tags = ['VIP']
    expect(addTag(tags, 'vip')).toEqual({ tags })
  })

  it('adds nothing for blank text', () => {
    const tags = ['vip']
    expect(addTag(tags, '   ')).toEqual({ tags })
  })

  it('refuses a long tag and a twenty-first one, saying why', () => {
    const tags = Array.from({ length: CLIENT_TAGS_MAX }, (_, index) => `tag${index}`)

    expect(addTag(['vip'], 'x'.repeat(CLIENT_TAG_MAX_LENGTH + 1)).error).toMatch(/30 characters/)
    expect(addTag(tags, 'one more')).toEqual({ tags, error: 'A client has 20 tags at most' })
  })
})
