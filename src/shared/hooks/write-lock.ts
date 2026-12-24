import { createContext, useContext, type MouseEvent } from 'react'

// Why nothing can be saved right now, or null when it can: Urpi support looking at a business. The controls that
// save read it, so a screen needs no check of its own
export const WriteLockContext = createContext<string | null>(null)

export const useWriteLock = () => useContext(WriteLockContext)

// The WhatsApp connection's own lock, given where it differs: a business locked for want of a card at Meta still
// connects its number and checks for the card, which is how it gets out. Undefined: the same as everything else
export const ConnectionLockContext = createContext<string | null | undefined>(undefined)

export function useConnectionLock() {
  const own = useContext(ConnectionLockContext)
  const lock = useWriteLock()
  return own === undefined ? lock : own
}

// What turns a locked control off while it stays focusable and hoverable, so its tooltip can say why
export function lockedProps(reason: string) {
  return { 'aria-disabled': true, title: reason, onClick: (event: MouseEvent) => event.preventDefault() } as const
}
