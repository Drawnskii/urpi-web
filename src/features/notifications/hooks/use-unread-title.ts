import { useEffect } from 'react'

import { setTabTitle } from '@/shared/lib'

// The unread count in the browser tab's title, so a member working elsewhere sees it
export function useUnreadTitle(unread: number) {
  useEffect(() => {
    setTabTitle({ unread })
    return () => setTabTitle({ unread: 0 })
  }, [unread])
}
