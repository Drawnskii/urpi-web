import { useMatchRoute } from '@tanstack/react-router'
import { useEffect, useEffectEvent, useRef } from 'react'
import { toast } from 'sonner'

import { claimAcrossTabs } from '../model/alert-claim'
import { canPlayChime, playChime } from '../model/chime'
import { alertTurn, newUrgent, notificationLabel, type Notification } from '../model/notification'
import { isSoundOn } from '../model/sound-store'

// Long enough to read and reach "Open"
const TOAST_MS = 10_000

// Interrupts the member for what is urgent and new since the list last changed: one toast, and one
// chime when they turned it on, whatever the number of open tabs, and neither for the chat on
// screen. What was already there when the page loaded stays quiet
export function useNotificationAlerts(items: Notification[] | undefined, onOpen: (item: Notification) => void) {
  const previous = useRef(items)
  const matchRoute = useMatchRoute()

  const interrupt = useEffectEvent((fresh: Notification[]) => {
    const chat = matchRoute({ to: '/chats/$chatId' })
    const tab = {
      chatId: chat ? chat.chatId : undefined,
      isVisible: document.visibilityState === 'visible',
      isFocused: document.hasFocus(),
    }
    for (const item of fresh) {
      const { isSeen, delayMs } = alertTurn(item, tab)
      const happening = `${item.id} ${item.updated_at}` // a repeat is another one
      // A tab showing that chat claims both and says nothing: the member is looking at it
      claimAcrossTabs(`urpi-toast ${happening}`, delayMs, () => {
        if (isSeen) return
        toast(notificationLabel(item.type), {
          id: item.id, // a repeat replaces its toast
          description: item.chat_name,
          duration: TOAST_MS,
          action: { label: 'Open', onClick: () => onOpen(item) },
        })
      })
      // A tab that can't play leaves the chime to one that can
      if (isSeen || (isSoundOn() && canPlayChime())) {
        claimAcrossTabs(`urpi-chime ${happening}`, delayMs, () => {
          if (!isSeen) playChime()
        })
      }
    }
  })

  useEffect(() => {
    const before = previous.current
    previous.current = items
    if (before && items) interrupt(newUrgent(before, items))
  }, [items])
}
