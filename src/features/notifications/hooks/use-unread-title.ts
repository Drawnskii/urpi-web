import { useEffect } from 'react'

import { tabTitle } from '../model/notification'

// The unread count in the browser tab's title, so a member working elsewhere sees it
export function useUnreadTitle(unread: number) {
  useEffect(() => {
    document.title = tabTitle(unread)
    return () => {
      document.title = tabTitle(0)
    }
  }, [unread])
}
