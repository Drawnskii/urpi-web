import { describe, expect, it } from 'vitest'

import {
  checkSavedReply,
  insertReply,
  matchSavedReplies,
  slashToken,
  toShortcut,
  type SavedReply,
} from '@/features/chats/model/saved-reply'

describe('slashToken', () => {
  it('is the "/word" at the caret, at the start or after a space', () => {
    expect(slashToken('/pre', 4)).toEqual({ start: 0, end: 4, query: 'pre' })
    expect(slashToken('Hola /', 6)).toEqual({ start: 5, end: 6, query: '' })
    expect(slashToken('Hola\n/hor bien', 9)).toEqual({ start: 5, end: 9, query: 'hor' })
  })

  it('is only what comes before the caret', () => {
    expect(slashToken('/precios', 4)).toEqual({ start: 0, end: 4, query: 'pre' })
  })

  it.each([
    ['and/or', 6],
    ['https://urpi.app', 16],
    ['/precios ', 9],
    ['/precios', 0],
    ['Hola', 4],
  ])('is nothing in %j at %i', (text, caret) => {
    expect(slashToken(text, caret)).toBeNull()
  })
})

describe('matchSavedReplies', () => {
  const replies: SavedReply[] = [
    { id: '1', shortcut: 'dirección', content: 'Av. Loja 12' },
    { id: '2', shortcut: 'horario', content: 'Abrimos a las 9. La dirección está en el perfil' },
    { id: '3', shortcut: 'precios', content: 'Desde $5' },
  ]
  const shortcuts = (query: string) => matchSavedReplies(replies, query).map((reply) => reply.shortcut)

  it('gives all of them for a bare "/"', () => {
    expect(shortcuts('')).toEqual(['dirección', 'horario', 'precios'])
  })

  it('puts shortcuts that start with it first, then what holds it, accents and case aside', () => {
    expect(shortcuts('DIRECCION')).toEqual(['dirección', 'horario'])
    expect(shortcuts('loja')).toEqual(['dirección'])
    expect(shortcuts('pre')).toEqual(['precios'])
  })

  it('gives none when nothing holds it', () => {
    expect(shortcuts('envío')).toEqual([])
  })
})

describe('insertReply', () => {
  it('replaces only the "/word" and puts the caret after the reply', () => {
    const text = 'Hola. /pre ¿Algo más?'
    const token = slashToken(text, 10)

    expect(token && insertReply(text, token, 'Desde $5')).toEqual({ text: 'Hola. Desde $5 ¿Algo más?', caret: 14 })
  })
})

describe('checkSavedReply', () => {
  it('asks for what is missing', () => {
    expect(checkSavedReply({ shortcut: '', content: '  ' })).toEqual({ shortcut: 'Required', content: 'Required' })
    expect(checkSavedReply({ shortcut: 'precios', content: 'Desde $5' })).toEqual({})
  })
})

describe('toShortcut', () => {
  it('keeps one word in lower case, without "/"', () => {
    expect(toShortcut('/Lista de Precios')).toBe('listadeprecios')
  })
})
