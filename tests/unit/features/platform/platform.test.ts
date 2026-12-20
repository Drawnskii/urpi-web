import { describe, expect, it } from 'vitest'

import { adminScreen, describeChange, msUntilLocked, type Staff } from '@/features/platform/model/platform'
import { ApiError } from '@/shared/api/api-error'

const STAFF: Staff = { email: 'ana@example.test', enrolled: true, verified_until: null }
const VERIFIED: Staff = { ...STAFF, verified_until: '2026-12-20T13:00:00Z' }

const refusal = (status: number, error: string) => new ApiError(status, { detail: 'no', error })

describe('adminScreen', () => {
  it('waits for the first answer', () => {
    expect(adminScreen(undefined, null)).toBe('loading')
  })

  it('asks a stranger to sign in, and refuses a signed-in user who is not staff', () => {
    expect(adminScreen(undefined, refusal(401, 'InvalidSessionError'))).toBe('sign-in')
    expect(adminScreen(undefined, refusal(403, 'NotPlatformStaffError'))).toBe('not-staff')
  })

  it('shows a failed first read, and keeps the screen when a later one fails', () => {
    expect(adminScreen(undefined, refusal(503, 'IdentityProviderUnavailableError'))).toBe('unavailable')
    expect(adminScreen(VERIFIED, refusal(503, 'IdentityProviderUnavailableError'))).toBe('in')
  })

  it('closes on a lost sign-in or lost access, whatever was answered before', () => {
    expect(adminScreen(VERIFIED, refusal(401, 'InvalidSessionError'))).toBe('sign-in')
    expect(adminScreen(VERIFIED, refusal(403, 'NotPlatformStaffError'))).toBe('not-staff')
  })

  it('sets the code up once, then asks for it until it is given', () => {
    expect(adminScreen({ ...STAFF, enrolled: false }, null)).toBe('set-up')
    expect(adminScreen(STAFF, null)).toBe('code')
    expect(adminScreen(VERIFIED, null)).toBe('in')
  })
})

describe('msUntilLocked', () => {
  const now = Date.parse('2026-12-20T12:00:00Z')

  it('is the time left of the admin session', () => {
    expect(msUntilLocked('2026-12-20T13:00:00Z', now)).toBe(3_600_000)
  })

  it('never asks in a loop when the clock runs ahead', () => {
    expect(msUntilLocked('2026-12-20T11:00:00Z', now)).toBe(10_000)
  })

  it('has nothing to wait for without a session', () => {
    expect(msUntilLocked(null, now)).toBe(false)
  })
})

describe('describeChange', () => {
  it('writes each value before and after', () => {
    expect(describeChange({ staff: false }, { staff: true })).toEqual(['staff: false → true'])
    expect(describeChange(null, { plan: 'PILOT' })).toEqual(['plan: — → "PILOT"'])
  })

  it('writes nothing for an action that changed nothing', () => {
    expect(describeChange(null, null)).toEqual([])
  })
})
