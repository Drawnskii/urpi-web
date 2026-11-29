import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { safeLocalStorage } from '@/shared/lib'

// The business the user is working in, remembered in this browser. Read outside React too:
// src/app/http.ts sends it as X-Tenant-ID, and the route guard checks it against the user's businesses
interface CurrentTenantState {
  tenantId: string | null
  setTenant: (tenantId: string) => void
  reset: () => void
}

// With nothing remembered (blocked storage), the guard picks the first business on every load
const useCurrentTenantStore = create<CurrentTenantState>()(
  persist(
    (set) => ({
      tenantId: null,
      setTenant: (tenantId) => set({ tenantId }),
      reset: () => set({ tenantId: null }),
    }),
    {
      name: 'urpi-current-tenant',
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({ tenantId: state.tenantId }),
    },
  ),
)

export const useCurrentTenantId = () => useCurrentTenantStore((state) => state.tenantId)

// Outside React (the app's HTTP setup, the route guard, logging out)
export const getCurrentTenantId = () => useCurrentTenantStore.getState().tenantId
export const setCurrentTenant = (tenantId: string) => useCurrentTenantStore.getState().setTenant(tenantId)
export const resetCurrentTenant = () => useCurrentTenantStore.getState().reset()
