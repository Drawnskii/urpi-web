import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { knowledgeApi } from '@/features/knowledge/api/knowledge-api'
import { configureHttp } from '@/shared/api/http-client'

describe('knowledgeApi', () => {
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>

  beforeEach(() => {
    configureHttp({ getHeaders: () => ({}) })
    fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify({}), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const sent = () =>
    fetchMock.mock.calls.map(([url, init]) => [String(url).replace(/^.*\/(knowledge|catalog)/, '/$1'), init?.method ?? 'GET'])

  it('uploads a file as a form with its title and whether it replaces the catalog', async () => {
    const file = new File(['pan 1.00'], 'precios.txt', { type: 'text/plain' })

    await knowledgeApi.uploadFile({ file, title: 'Precios', replacesCatalog: true })

    const init = fetchMock.mock.calls[0][1] as RequestInit
    const form = init.body as FormData
    expect(sent()).toEqual([['/knowledge/sources', 'POST']])
    expect([form.get('title'), form.get('replaces_catalog'), (form.get('file') as File).name]).toEqual([
      'Precios',
      'true',
      'precios.txt',
    ])
  })

  it('sends a text with the catalog flag by the backend’s names', async () => {
    await knowledgeApi.addText({ title: 'Hoy', text: 'Abrimos hasta las 8', replacesCatalog: false })

    const init = fetchMock.mock.calls[0][1] as RequestInit
    expect(sent()).toEqual([['/knowledge/sources/text', 'POST']])
    expect(init.body).toBe(JSON.stringify({ title: 'Hoy', text: 'Abrimos hasta las 8', replaces_catalog: false }))
  })

  it('reads only the proposed change sets, and applies or discards one', async () => {
    await knowledgeApi.listProposals()
    await knowledgeApi.applyChangeSet('c1')
    await knowledgeApi.discardChangeSet('c2')

    expect(sent()).toEqual([
      ['/knowledge/change-sets?status=PROPOSED', 'GET'],
      ['/knowledge/change-sets/c1/apply', 'POST'],
      ['/knowledge/change-sets/c2/discard', 'POST'],
    ])
  })

  it('changes the profile by the fields sent, and replaces the hours whole', async () => {
    await knowledgeApi.changeProfile({ city: 'Quito', phone: null })
    await knowledgeApi.replaceHours([{ day: 1, start: '09:00', end: '13:00' }])

    const [profile, hours] = fetchMock.mock.calls.map(([, init]) => init?.body)
    expect(sent()).toEqual([
      ['/knowledge/profile', 'PATCH'],
      ['/knowledge/hours', 'PUT'],
    ])
    expect(profile).toBe(JSON.stringify({ city: 'Quito', phone: null }))
    expect(hours).toBe(JSON.stringify({ windows: [{ day: 1, start: '09:00', end: '13:00' }] }))
  })

  it('adds, changes and removes items and entries', async () => {
    await knowledgeApi.addItem({ type: 'PRODUCT', name: 'Pan', price: '1.50' })
    await knowledgeApi.changeItem('i1', { price: null })
    await knowledgeApi.removeItem('i1')
    await knowledgeApi.addEntry({ kind: 'FAQ', topic: 'Delivery', content: 'Sí' })
    await knowledgeApi.changeEntry('e1', { content: 'No' })
    await knowledgeApi.removeEntry('e1')

    expect(sent()).toEqual([
      ['/catalog/items', 'POST'],
      ['/catalog/items/i1', 'PATCH'],
      ['/catalog/items/i1', 'DELETE'],
      ['/knowledge/entries', 'POST'],
      ['/knowledge/entries/e1', 'PATCH'],
      ['/knowledge/entries/e1', 'DELETE'],
    ])
    expect(fetchMock.mock.calls[1][1]?.body).toBe(JSON.stringify({ price: null }))
  })
})
