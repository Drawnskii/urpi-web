import { afterEach, describe, expect, it, vi } from 'vitest'

import { uploadFile } from '@/shared/api/upload-file'

// An XMLHttpRequest that does what the test says once the file is sent
function stubRequest(answer: (request: FakeRequest) => void) {
  const requests: FakeRequest[] = []
  vi.stubGlobal(
    'XMLHttpRequest',
    class extends FakeRequest {
      constructor() {
        super(answer)
        requests.push(this)
      }
    },
  )
  return requests
}

class FakeRequest {
  status = 0
  method = ''
  url = ''
  headers: Record<string, string> = {}
  body: unknown
  upload: { onprogress?: (event: { lengthComputable: boolean; loaded: number; total: number }) => void } = {}
  onload?: () => void
  onerror?: () => void
  onabort?: () => void
  private answer: (request: FakeRequest) => void

  constructor(answer: (request: FakeRequest) => void) {
    this.answer = answer
  }

  open(method: string, url: string) {
    this.method = method
    this.url = url
  }

  setRequestHeader(name: string, value: string) {
    this.headers[name] = value
  }

  send(body: unknown) {
    this.body = body
    this.answer(this)
  }
}

const FILE = new File(['%PDF'], 'precios.pdf', { type: 'application/pdf' })
const HEADERS = { 'Content-Type': 'application/pdf', 'If-None-Match': '*' }

describe('uploadFile', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('puts the file with the signed headers alone, saying how far it is', async () => {
    const requests = stubRequest((request) => {
      request.upload.onprogress?.({ lengthComputable: true, loaded: 1, total: 3 })
      request.upload.onprogress?.({ lengthComputable: false, loaded: 2, total: 0 })
      request.upload.onprogress?.({ lengthComputable: true, loaded: 3, total: 3 })
      request.status = 200
      request.onload?.()
    })
    const onProgress = vi.fn<(percent: number) => void>()

    await uploadFile('https://bucket.example/key', HEADERS, FILE, onProgress)

    const [request] = requests
    expect([request.method, request.url]).toEqual(['PUT', 'https://bucket.example/key'])
    expect(request.headers).toEqual(HEADERS)
    expect(request.body).toBe(FILE)
    expect(onProgress.mock.calls).toEqual([[33], [100]])
  })

  it.each([
    ['a refusal', (request: FakeRequest) => ((request.status = 403), request.onload?.())],
    ['a network failure', (request: FakeRequest) => request.onerror?.()],
    ['an abort', (request: FakeRequest) => request.onabort?.()],
  ])('rejects after %s', async (_case, answer) => {
    stubRequest(answer)

    await expect(uploadFile('https://bucket.example/key', HEADERS, FILE)).rejects.toThrow("Couldn't upload the file")
  })
})
