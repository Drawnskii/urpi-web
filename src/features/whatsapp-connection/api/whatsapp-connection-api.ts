import { http, isApiError } from '@/shared/api'

import type {
  ConnectWhatsAppAccountInput,
  WhatsAppConnection,
  WhatsAppProfile,
  WhatsAppProfileInput,
} from '../model/whatsapp-connection'

export const whatsAppConnectionApi = {
  // The tenant's live number (CONNECTING or ACTIVE); null when it has none (404)
  get: async () => {
    try {
      return await http<WhatsAppConnection>('/whatsapp/connections')
    } catch (error) {
      if (isApiError(error) && error.isNotFound) return null
      throw error
    }
  },

  // 201 ACTIVE. 409: already connected, or the number is another tenant's. 502: Meta failed a step
  connect: (input: ConnectWhatsAppAccountInput) =>
    http<WhatsAppConnection>('/whatsapp/connections', { method: 'POST', body: input }),

  // Finishes a connection that stayed CONNECTING (no new popup needed). 404: nothing to finish
  finish: () => http<WhatsAppConnection>('/whatsapp/connections/retry', { method: 'POST' }),

  // Asks Meta about the payment method now. 404: no connected number. 502: Meta didn't answer
  checkPaymentMethod: () => http<WhatsAppConnection>('/whatsapp/connections/payment-method/check', { method: 'POST' }),

  // 404: no connected number. 502: Meta didn't answer
  profile: () => http<WhatsAppProfile>('/whatsapp/profile'),

  // 204. A form: the photo is a JPEG or PNG. 422 too long or not an image; 502: Meta refused
  changeProfile: ({ about, description, photo }: WhatsAppProfileInput) => {
    const body = new FormData()
    body.set('about', about)
    body.set('description', description)
    if (photo) body.set('photo', photo)
    return http<void>('/whatsapp/profile', { method: 'PUT', body })
  },

  // 204: disconnected, token and PIN wiped (even if Meta failed to unsubscribe the app). 404: no number
  disconnect: () => http<void>('/whatsapp/connections', { method: 'DELETE' }),
}
