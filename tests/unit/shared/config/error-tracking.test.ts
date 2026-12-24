import { describe, expect, it } from 'vitest'

import { scrubError } from '@/shared/config/error-tracking'

describe('scrubError', () => {
  it('keeps the error’s type and stack and nothing it was about', () => {
    const stacktrace = { frames: [{ function: 'save' }] }
    const event = scrubError({
      type: undefined,
      message: 'client +593999999999 not found',
      transaction: '/invitations/secret-token',
      request: { url: 'https://dashboard.urpi.app/invitations/secret-token' },
      user: { ip_address: '1.2.3.4' },
      extra: { __serialized__: { phone: '+593999999999' } },
      exception: { values: [{ type: 'ApiError', value: 'client +593999999999 not found', stacktrace }] },
    })

    expect(event).toEqual({ type: undefined, exception: { values: [{ type: 'ApiError', stacktrace }] } })
  })
})
