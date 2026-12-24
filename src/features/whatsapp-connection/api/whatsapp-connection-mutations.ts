import { useMutation, useQueryClient } from '@tanstack/react-query'

import { isApiError } from '@/shared/api'
import { resizeImage } from '@/shared/lib'

import type { WhatsAppConnection, WhatsAppProfileInput } from '../model/whatsapp-connection'
import { whatsAppConnectionApi } from './whatsapp-connection-api'
import { whatsAppConnectionKeys } from './whatsapp-connection-queries'

// Named after the backend's use cases. Connect, finish and the payment method check return the
// connection: it becomes the cached one

function useSaveConnection() {
  const queryClient = useQueryClient()
  return {
    onSuccess: (connection: WhatsAppConnection) =>
      queryClient.setQueryData(whatsAppConnectionKeys.detail(), connection),
    // 409: already connected. 404: no number to finish or check. Another tab, another member or Meta
    // moved on: show what's there
    onError: (error: Error) => {
      if (isApiError(error) && (error.isConflict || error.isNotFound)) {
        return queryClient.invalidateQueries({ queryKey: whatsAppConnectionKeys.detail() })
      }
    },
  }
}

export function useConnectWhatsAppAccount() {
  return useMutation({ mutationFn: whatsAppConnectionApi.connect, ...useSaveConnection() })
}

export function useFinishWhatsAppConnection() {
  return useMutation({ mutationFn: whatsAppConnectionApi.finish, ...useSaveConnection() })
}

export function useCheckPaymentMethod() {
  return useMutation({ mutationFn: whatsAppConnectionApi.checkPaymentMethod, ...useSaveConnection() })
}

// The photo goes square and small, as WhatsApp shows it
export function useChangeWhatsAppProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ photo, ...texts }: WhatsAppProfileInput) =>
      whatsAppConnectionApi.changeProfile({
        ...texts,
        photo: photo && (await resizeImage(photo, { size: 640, type: 'image/jpeg', square: true })),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: whatsAppConnectionKeys.profile() }),
  })
}

// The tenant has no live number afterwards: null, as GET's 404 would say, without a refetch.
// 404: already disconnected (another tab, another member, or Meta): the same
export function useDisconnectWhatsAppAccount() {
  const queryClient = useQueryClient()
  const forget = () => queryClient.setQueryData(whatsAppConnectionKeys.detail(), null)
  return useMutation({
    mutationFn: whatsAppConnectionApi.disconnect,
    onSuccess: forget,
    onError: (error: Error) => {
      if (isApiError(error) && error.isNotFound) forget()
    },
  })
}
