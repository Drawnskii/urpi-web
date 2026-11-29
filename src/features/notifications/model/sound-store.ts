import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { safeLocalStorage } from '@/shared/lib'

// Whether urgent notifications make a sound in this browser: off until the member turns it on
interface SoundState {
  isOn: boolean
  setOn: (isOn: boolean) => void
}

const STORAGE_KEY = 'urpi-notification-sound'

const useSoundStore = create<SoundState>()(
  persist(
    (set) => ({
      isOn: false,
      setOn: (isOn) => set({ isOn }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({ isOn: state.isOn }),
    },
  ),
)

// The member's other tabs change it too: follow them, as any of them may be the one that chimes
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) void useSoundStore.persist.rehydrate()
  })
}

export const useIsSoundOn = () => useSoundStore((state) => state.isOn)

// Outside rendering (when a notification arrives)
export const isSoundOn = () => useSoundStore.getState().isOn
export const setSoundOn = (isOn: boolean) => useSoundStore.getState().setOn(isOn)
