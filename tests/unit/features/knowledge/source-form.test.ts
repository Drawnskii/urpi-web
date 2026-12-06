import { describe, expect, it } from 'vitest'

import { checkSource, emptySource, titleOf } from '@/features/knowledge/model/source-form'

const file = (name: string, size = 10) => new File([new Uint8Array(size)], name)

describe('the source form', () => {
  it('titles a file by its name without the extension', () => {
    expect(titleOf('Lista de precios 2026.pdf')).toBe('Lista de precios 2026')
    expect(titleOf('menu')).toBe('menu')
    expect(titleOf('a.b.c.txt')).toBe('a.b.c')
  })

  it('needs a title and a file that can be read', () => {
    expect(checkSource(emptySource, 'FILE')).toEqual({ title: 'Required', file: 'Choose a file' })
    expect(checkSource({ ...emptySource, title: 'Menú', file: file('menu.PDF') }, 'FILE')).toEqual({})
    expect(checkSource({ ...emptySource, title: 'Menú', file: file('menu.exe') }, 'FILE').file).toMatch(/PDF, photos/)
    expect(checkSource({ ...emptySource, title: 'Menú', file: file('menu.pdf', 0) }, 'FILE')).toEqual({ file: 'The file is empty' })
    expect(checkSource({ ...emptySource, title: 'Menú', file: { name: 'a.pdf', size: 16 * 1024 * 1024 } as File }, 'FILE')).toEqual({
      file: 'The file is over 15 MB',
    })
  })

  it('needs a title and a text of the backend’s length, and no file', () => {
    expect(checkSource(emptySource, 'TEXT')).toEqual({ title: 'Required', text: 'Required' })
    expect(checkSource({ ...emptySource, title: 'Hoy', text: 'Abrimos hasta las 8' }, 'TEXT')).toEqual({})
    expect(checkSource({ ...emptySource, title: 'Hoy', text: 'x'.repeat(50_001) }, 'TEXT').text).toMatch(/^At most 50[.,]000 characters$/)
  })
})
