import { describe, expect, it } from 'vitest'

import { ATTACHMENT_ACCEPT, attachmentProblem } from '@/features/chats/model/attachment'

const MB = 1024 * 1024

// The start of a PNG: its signature, header chunk, bit depth and colour type
function pngHeader(depth: number, colourType: number) {
  return new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1, depth, colourType])
}

// What the check reads of a file: a real one of 100 MB isn't needed
function file(type: string, size = 2048, name = 'precios.pdf', header = pngHeader(8, 2)) {
  return { type, size, name, slice: () => new Blob([header]) } as unknown as File
}

function problem(files: File[], side = 800) {
  return attachmentProblem(files, async () => ({ width: side, height: 600 }))
}

describe('attachmentProblem', () => {
  it.each([
    ['image/jpeg', 5 * MB],
    ['image/png', 5 * MB],
    ['application/pdf', 100 * MB],
  ])("takes a %s up to WhatsApp's limit", async (type, limit) => {
    expect(await problem([file(type, limit)])).toBeNull()
    expect(await problem([file(type, limit + 1)])).toContain(`over ${limit / MB} MB`)
  })

  it.each(['image/webp', 'video/mp4', 'text/html', ''])('refuses another type (%s)', async (type) => {
    expect(await problem([file(type)])).toBe('Only a JPEG or PNG image, or a PDF, can be sent.')
  })

  it('takes one file, with something in it and a name that fits', async () => {
    expect(await problem([file('image/png'), file('image/png')])).toBe('Attach one file at a time.')
    expect(await problem([file('image/png', 0)])).toBe('That file is empty.')
    expect(await problem([file('application/pdf', 1, `${'a'.repeat(252)}.pdf`)])).toBe("That file's name is too long.")
  })

  it('takes an image up to 4096 pixels on its longer side', async () => {
    expect(await problem([file('image/png')], 4096)).toBeNull()
    expect(await problem([file('image/jpeg')], 4097)).toBe('That image is over 4096 pixels on a side.')
  })

  it.each([
    ['a palette', 8, 3],
    ['grayscale', 8, 0],
    ['grayscale with alpha', 8, 4],
    ['16 bits per channel', 16, 2],
  ])('refuses a PNG with %s', async (_case, depth, colourType) => {
    const png = file('image/png', 2048, 'menu.png', pngHeader(depth, colourType))

    expect(await problem([png])).toContain("can't take this PNG's colour format")
  })

  it('takes an RGBA PNG, and leaves a file that only calls itself one to the decoder', async () => {
    expect(await problem([file('image/png', 2048, 'menu.png', pngHeader(8, 6))])).toBeNull()
    expect(await problem([file('image/png', 2048, 'menu.png', new Uint8Array([1, 2, 3]))])).toBeNull()
  })

  it("says so of an image that can't be read", async () => {
    const unreadable = () => Promise.reject(new Error('InvalidStateError'))

    expect(await attachmentProblem([file('image/png')], unreadable)).toBe("That image can't be read.")
    expect(await attachmentProblem([file('application/pdf')], unreadable)).toBeNull() // never decoded
  })

  it('offers the chooser the same types', () => {
    expect(ATTACHMENT_ACCEPT).toBe('image/jpeg,image/png,application/pdf')
  })
})
