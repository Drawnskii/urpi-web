// One of the member's open tabs acts on each alert (Web Locks). The lock stays held a while, so a
// tab that hears of it later (a slow stream, a catch-up) finds it taken
const HOLD_MS = 10 * 60_000

export function claimAcrossTabs(name: string, delayMs: number, act: () => void) {
  setTimeout(() => {
    // No Web Locks (an insecure origin, an old browser): every tab acts
    if (!navigator.locks) return act()
    void navigator.locks.request(name, { ifAvailable: true }, async (lock) => {
      if (lock === null) return
      act()
      await new Promise((resolve) => setTimeout(resolve, HOLD_MS))
    })
  }, delayMs)
}
