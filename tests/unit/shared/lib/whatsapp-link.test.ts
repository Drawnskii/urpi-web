import { describe, expect, it } from 'vitest'

import { whatsappLink } from '@/shared/lib'

describe('whatsappLink', () => {
  it('opens a chat with the number, however it is written', () => {
    expect(whatsappLink('+593 99 111-1111')).toBe('https://wa.me/593991111111')
  })

  it('leaves the message written', () => {
    expect(whatsappLink('593991111111', 'Hi & bye')).toBe('https://wa.me/593991111111?text=Hi%20%26%20bye')
  })
})
