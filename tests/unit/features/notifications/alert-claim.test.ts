import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { claimAcrossTabs } from '@/features/notifications/model/alert-claim'

// The browser's Web Locks, as far as ifAvailable requests go: a name is held until its callback settles
function stubLocks() {
  const held = new Set<string>()
  async function request(name: string, _options: LockOptions, run: (lock: object | null) => unknown) {
    if (held.has(name)) return run(null)
    held.add(name)
    try {
      return await run({ name })
    } finally {
      held.delete(name)
    }
  }
  vi.stubGlobal('navigator', { locks: { request } })
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('claimAcrossTabs', () => {
  it('lets only the first to claim a name act, however late the others ask', async () => {
    stubLocks()
    const acted: string[] = []

    claimAcrossTabs('alert', 500, () => acted.push('hidden tab'))
    claimAcrossTabs('alert', 250, () => acted.push('focused tab'))
    claimAcrossTabs('another', 500, () => acted.push('another alert'))
    await vi.advanceTimersByTimeAsync(60_000)
    claimAcrossTabs('alert', 0, () => acted.push('late tab'))
    await vi.advanceTimersByTimeAsync(0)

    expect(acted).toEqual(['focused tab', 'another alert'])
  })

  it('acts anyway where the browser has no locks', () => {
    vi.stubGlobal('navigator', {})
    const act = vi.fn()

    claimAcrossTabs('alert', 250, act)
    expect(act).not.toHaveBeenCalled()
    vi.advanceTimersByTime(250)

    expect(act).toHaveBeenCalledOnce()
  })
})
