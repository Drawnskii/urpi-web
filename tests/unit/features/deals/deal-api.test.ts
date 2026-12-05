import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { dealApi } from '@/features/deals/api/deal-api'
import { configureHttp } from '@/shared/api/http-client'

describe('dealApi', () => {
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>

  beforeEach(() => {
    configureHttp({ getHeaders: () => ({}) })
    fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify([]), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const last = () => fetchMock.mock.calls[0] as [string, RequestInit]

  it('reads the pipeline with the filters by their backend names', async () => {
    await dealApi.getPipeline({ owner: 'm', q: 'cake', min: '5' })

    expect(last()[0]).toMatch(/\/pipeline\?owner_member_id=m&search=cake&min_value=5$/)
  })

  it('reads the pipeline without a query when nothing is filtered', async () => {
    await dealApi.getPipeline({})

    expect(last()[0]).toMatch(/\/pipeline$/)
  })

  it('lists a stage’s page of deals', async () => {
    await dealApi.list({ filters: { tag: 'vip' }, stageId: 'stage-1', limit: 50, offset: 100 })

    expect(last()[0]).toMatch(/\/deals\?tag=vip&stage_id=stage-1&limit=50&offset=100$/)
  })

  it('lists every deal sorted', async () => {
    await dealApi.list({ filters: {}, sort: 'VALUE', descending: true, limit: 25, offset: 0 })

    expect(last()[0]).toMatch(/\/deals\?sort=VALUE&descending=true&limit=25&offset=0$/)
  })

  it('adds a deal with POST /deals', async () => {
    const input = { client_id: 'c', title: 'Cake', value: '5', currency: 'USD', owner_member_id: null, expected_close_date: null, stage_id: null }

    await dealApi.add(input)

    expect(last()[0]).toMatch(/\/deals$/)
    expect(last()[1].method).toBe('POST')
    expect(JSON.parse(last()[1].body as string)).toEqual(input)
  })

  it('replaces a deal’s details with PUT /deals/{id}', async () => {
    await dealApi.change('d1', { title: 'Cake', value: null, currency: null, owner_member_id: null, expected_close_date: null })

    expect(last()[0]).toMatch(/\/deals\/d1$/)
    expect(last()[1].method).toBe('PUT')
  })

  it('moves a deal between two cards with POST /deals/{id}/move, leaving out what isn’t there', async () => {
    await dealApi.move('d1', { stage_id: 's2', previous_deal_id: 'a', next_deal_id: undefined })

    expect(last()[0]).toMatch(/\/deals\/d1\/move$/)
    expect(JSON.parse(last()[1].body as string)).toEqual({ stage_id: 's2', previous_deal_id: 'a' })
  })

  it('adds a note and reads the timeline', async () => {
    await dealApi.addNote('d1', 'Called')
    await dealApi.listActivities('d1')

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/deals\/d1\/notes$/)
    expect(JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string)).toEqual({ text: 'Called' })
    expect(fetchMock.mock.calls[1][0]).toMatch(/\/deals\/d1\/activities$/)
  })

  it('lists one client’s deals in every stage', async () => {
    await dealApi.list({ filters: {}, clientId: 'c1', limit: 20, offset: 0 })

    expect(last()[0]).toMatch(/\/deals\?client_id=c1&limit=20&offset=0$/)
  })

  it('adds a deal from a chat with the chat in the body', async () => {
    const input = {
      client_id: 'c',
      chat_id: 'chat-1',
      title: 'Cake',
      value: null,
      currency: null,
      owner_member_id: null,
      expected_close_date: null,
      stage_id: null,
    }

    await dealApi.add(input)

    expect(JSON.parse(last()[1].body as string)).toEqual(input)
  })

  it('counts the open deals of several clients with one repeated parameter', async () => {
    await dealApi.countOpen(['c1', 'c2'])

    expect(last()[0]).toMatch(/\/deals\/counts\?client_ids=c1&client_ids=c2$/)
  })

  it('reads and replaces the settings with /crm/settings', async () => {
    await dealApi.getSettings()
    await dealApi.changeSettings({ win_deals_on_sale: false, agent_manages_leads: false })

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/crm\/settings$/)
    const put = fetchMock.mock.calls[1] as [string, RequestInit]
    expect(put[0]).toMatch(/\/crm\/settings$/)
    expect(put[1].method).toBe('PUT')
    expect(JSON.parse(put[1].body as string)).toEqual({ win_deals_on_sale: false, agent_manages_leads: false })
  })
})
