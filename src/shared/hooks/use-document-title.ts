import { useEffect } from 'react'

import { setTabTitle } from '@/shared/lib'

/** Names the page in the browser tab's title. None leaves it as it is */
export function useDocumentTitle(page: string | undefined) {
  useEffect(() => {
    if (!page) return
    setTabTitle({ page })
    return () => setTabTitle({ page: undefined })
  }, [page])
}
