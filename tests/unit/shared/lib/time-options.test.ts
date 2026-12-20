import { describe, expect, it } from 'vitest'

import { timeOptions } from '@/shared/lib/time-options'

describe('the times a list offers', () => {
  it('are every half hour and the end of the day', () => {
    const options = timeOptions('09:00')

    expect(options).toHaveLength(49)
    expect(options.slice(0, 3)).toEqual(['00:00', '00:30', '01:00'])
    expect(options.at(-1)).toBe('23:59')
  })

  it('can be closer together', () => {
    expect(timeOptions('09:00', 15).slice(0, 3)).toEqual(['00:00', '00:15', '00:30'])
  })

  it('keep a chosen time between two, in its place', () => {
    const options = timeOptions('06:45')

    expect(options.slice(options.indexOf('06:45') - 1, options.indexOf('06:45') + 2)).toEqual(['06:30', '06:45', '07:00'])
  })
})
