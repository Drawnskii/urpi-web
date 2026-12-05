import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { clientApi } from '@/features/clients/api/client-api'
import { clientLabel, isE164 } from '@/features/clients/model/client'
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
})
