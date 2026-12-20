import { createContext, useContext, type MouseEvent } from 'react'

// Why nothing can be saved right now, or null when it can: Urpi support looking at a business. The controls that
// save read it, so a screen needs no check of its own
export const WriteLockContext = createContext<string | null>(null)

export const useWriteLock = () => useContext(WriteLockContext)

// What turns a locked control off while it stays focusable and hoverable, so its tooltip can say why
export function lockedProps(reason: string) {
  return { 'aria-disabled': true, title: reason, onClick: (event: MouseEvent) => event.preventDefault() } as const
}
