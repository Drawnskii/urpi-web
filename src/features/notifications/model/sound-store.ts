import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { safeLocalStorage } from '@/shared/lib'

// Whether urgent notifications make a sound in this browser: off until the member turns it on
interface SoundState {
  isOn: boolean
  setOn: (isOn: boolean) => void
}

const useSoundStore = create<SoundState>()(
  persist(
    (set) => ({
      isOn: false,
      setOn: (isOn) => set({ isOn }),
    }),
    {
      name: 'urpi-notification-sound',
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({ isOn: state.isOn }),
    },
  ),
)

export const useIsSoundOn = () => useSoundStore((state) => state.isOn)

// Outside rendering (when a notification arrives)
export const isSoundOn = () => useSoundStore.getState().isOn
export const setSoundOn = (isOn: boolean) => useSoundStore.getState().setOn(isOn)
