import { useMutation, useQueryClient } from '@tanstack/react-query'

import { supportApi } from './support-api'
import { supportKeys } from './support-queries'

// The session's changes answer with it: the banner and the write lock follow at once
function useSessionChange<Input>(change: (input: Input) => ReturnType<typeof supportApi.session>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSuccess: (session) => queryClient.setQueryData(supportKeys.session(), session),
  })
}

export const useChangeSupportMode = () => useSessionChange(supportApi.changeMode)
export const useExtendSupport = () => useSessionChange<void>(supportApi.extend)

export function useExitSupport() {
  return useMutation({ mutationFn: supportApi.exit })
}

// The owner's: however it went, the page is read again
function useSecurityChange<Input>(change: (input: Input) => Promise<void>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSettled: () => queryClient.invalidateQueries({ queryKey: supportKeys.security() }),
  })
}

export const useAllowSupportAccess = () => useSecurityChange(supportApi.allowAccess)
export const useApproveSupport = () => useSecurityChange(supportApi.approve)
export const useEndSupport = () => useSecurityChange(supportApi.end)
