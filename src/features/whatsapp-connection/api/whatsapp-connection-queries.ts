import { queryOptions } from '@tanstack/react-query'

import { whatsAppConnectionApi } from './whatsapp-connection-api'

export const whatsAppConnectionKeys = {
  all: ['whatsapp-connection'] as const,
  detail: () => [...whatsAppConnectionKeys.all, 'current'] as const,
  profile: () => [...whatsAppConnectionKeys.all, 'profile'] as const,
}

export const whatsAppConnectionQueries = {
  // The tenant has one live number at most: no id needed
  detail: () => queryOptions({ queryKey: whatsAppConnectionKeys.detail(), queryFn: whatsAppConnectionApi.get }),
  profile: () => queryOptions({ queryKey: whatsAppConnectionKeys.profile(), queryFn: whatsAppConnectionApi.profile }),
}
