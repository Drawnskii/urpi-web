// The admin app (admin.html, `vite --mode admin`): Urpi's own staff. Its own build, so nothing of it ships in
// the app businesses use
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@/app/styles/index.css'
import { platformQueries } from '@/features/platform'
import { AdminPage } from '@/pages/admin/admin-page'
import { configureHttp, isApiError, queryDefaults } from '@/shared/api'
import { TooltipProvider } from '@/shared/components/ui/tooltip'
import { startErrorTracking } from '@/shared/config'

// The admin session ran out, or the whole sign-in: reading the staff member again shows the screen it needs
function readStaffAgain() {
  void queryClient.invalidateQueries({ queryKey: platformQueries.me().queryKey })
}

function handleError(error: Error) {
  if (isApiError(error) && error.code === 'AdminCodeRequiredError') readStaffAgain()
}

const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
  defaultOptions: queryDefaults,
})

// No X-Tenant-ID: staff belong to no business
configureHttp({ getHeaders: () => ({}), onUnauthorized: readStaffAgain })

createRoot(document.getElementById('root')!, startErrorTracking()).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AdminPage />
      </TooltipProvider>
    </QueryClientProvider>
  </StrictMode>,
)
