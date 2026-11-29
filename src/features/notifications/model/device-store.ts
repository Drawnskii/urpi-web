import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { safeLocalStorage } from '@/shared/lib'

// This browser's own notification settings
interface DeviceState {
  isSoundOn: boolean // whether urgent notifications chime: off until the member turns it on
  pushOwnerId: string | null // the user whose pushes this browser gets; null: push is off here
}

const STORAGE_KEY = 'urpi-notification-device'

const useDeviceStore = create<DeviceState>()(
  persist((): DeviceState => ({ isSoundOn: false, pushOwnerId: null }), {
    name: STORAGE_KEY,
    storage: createJSONStorage(() => safeLocalStorage),
  }),
)

// The member's other tabs change it too: follow them, as any of them may be the one that alerts
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) void useDeviceStore.persist.rehydrate()
  })
}

export const useIsSoundOn = () => useDeviceStore((state) => state.isSoundOn)

// Outside rendering (when a notification arrives, turning push on and off)
export const isSoundOn = () => useDeviceStore.getState().isSoundOn
export const setSoundOn = (isOn: boolean) => useDeviceStore.setState({ isSoundOn: isOn })
export const getPushOwner = () => useDeviceStore.getState().pushOwnerId
export const setPushOwner = (userId: string | null) => useDeviceStore.setState({ pushOwnerId: userId })
