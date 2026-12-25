import { describe, expect, it } from 'vitest'

import { tabTitle } from '@/shared/lib/tab-title'

describe('the browser tab’s title', () => {
  it.each([
    { unread: 0, page: undefined, title: 'Urpi' },
    { unread: 3, page: undefined, title: '(3) Urpi' },
    { unread: 0, page: 'Chats', title: 'Chats · Urpi' },
    { unread: 3, page: 'Chats', title: '(3) Chats · Urpi' },
  ])('$title', ({ unread, page, title }) => {
    expect(tabTitle(unread, page, 'Urpi')).toBe(title)
  })
})
