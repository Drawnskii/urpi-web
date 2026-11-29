import type { StateStorage } from 'zustand/middleware'

// localStorage that never throws, for persisted stores. Blocked storage (privacy settings, some
// private windows) throws on every call, and persist only catches it on the first read: then nothing
// is remembered and nothing crashes
export const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name)
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value)
    } catch {
      // not remembered: the value still holds until the page reloads
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name)
    } catch {
      // nothing was remembered
    }
  },
}
