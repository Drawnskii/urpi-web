import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from '@/app/app'
import { setupHttp } from '@/app/http'
import '@/app/styles/index.css'
import { startErrorTracking } from '@/shared/config'

setupHttp()
// Shows pushes with the app closed (public/sw.js). A browser without it just gets none
void navigator.serviceWorker?.register('/sw.js').catch(() => {})

createRoot(document.getElementById('root')!, startErrorTracking()).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
