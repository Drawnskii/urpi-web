import type { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'

import { Toaster } from '@/shared/components/ui/sonner'
import { TooltipProvider } from '@/shared/components/ui/tooltip'
import { t } from '@/shared/i18n'

import { queryClient } from './query-client'

interface ProvidersProps {
  children: ReactNode
}

export function Providers({ children }: ProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {/* Every shadcn Tooltip needs it above; the sidebar's collapsed icons use them */}
      <TooltipProvider>{children}</TooltipProvider>
      {/* Where toast() shows. At the top: the bottom is the composer's */}
      <Toaster position="top-center" containerAriaLabel={t('Notifications')} />
    </QueryClientProvider>
  )
}
