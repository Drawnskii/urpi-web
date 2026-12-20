import { describe, expect, it } from 'vitest'

import { noticeStatus, noticeWindow, type Announcement } from '@/features/platform/model/config'

const NOW = new Date('2026-12-20T12:00:00Z')

describe('noticeWindow', () => {
  it('starts now and ends after the duration when no day is picked', () => {
    expect(noticeWindow('', '09:00', '180', NOW)).toEqual({ starts_at: null, ends_at: '2026-12-20T15:00:00.000Z' })
  })

  it('has no end when it is left open', () => {
    expect(noticeWindow('', '09:00', 'open', NOW)).toEqual({ starts_at: null, ends_at: null })
  })

  it('counts the duration from the day and time picked, in the viewer’s clock', () => {
    const { starts_at, ends_at } = noticeWindow('2026-12-25', '22:00', '60', NOW)

    expect(new Date(starts_at!).getTime()).toBe(new Date('2026-12-25T22:00:00').getTime())
    expect(new Date(ends_at!).getTime() - new Date(starts_at!).getTime()).toBe(60 * 60_000)
  })
})

describe('noticeStatus', () => {
  const notice = (fields: Partial<Announcement>): Announcement => ({
    id: 'n1',
    message: 'Mantenimiento',
    level: 'WARNING',
    starts_at: '2026-12-20T10:00:00Z',
    ends_at: null,
    ended_at: null,
    created_by: 'ana@example.test',
    ...fields,
  })
  const now = NOW.getTime()

  it('is showing from its start until staff take it down or its end passes', () => {
    expect(noticeStatus(notice({}), now)).toBe('Showing')
    expect(noticeStatus(notice({ ends_at: '2026-12-20T13:00:00Z' }), now)).toBe('Showing')
    expect(noticeStatus(notice({ ends_at: '2026-12-20T12:00:00Z' }), now)).toBe('Over')
    expect(noticeStatus(notice({ ended_at: '2026-12-20T11:00:00Z' }), now)).toBe('Over')
  })

  it('is scheduled before its start', () => {
    expect(noticeStatus(notice({ starts_at: '2026-12-20T18:00:00Z' }), now)).toBe('Scheduled')
  })
})
