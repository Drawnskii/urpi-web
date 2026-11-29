import { useEffect, useEffectEvent, useRef } from 'react'
import { toast } from 'sonner'

import { playChime } from '../model/chime'
import { newUrgent, notificationLabel, type Notification } from '../model/notification'
import { isSoundOn } from '../model/sound-store'

// Long enough to read and reach "Open"
const TOAST_MS = 10_000

// Interrupts the member for what is urgent and new since the list last changed: a toast each, and
// one chime when they turned it on. What was already there when the page loaded stays quiet
export function useNotificationAlerts(items: Notification[] | undefined, onOpen: (item: Notification) => void) {
  const previous = useRef(items)

  const interrupt = useEffectEvent((fresh: Notification[]) => {
    for (const item of fresh) {
      toast(notificationLabel(item.type), {
        id: item.id, // a repeat replaces its toast
        description: item.chat_name,
        duration: TOAST_MS,
        action: { label: 'Open', onClick: () => onOpen(item) },
      })
    }
    if (fresh.length > 0 && isSoundOn()) playChime()
  })

  useEffect(() => {
    const before = previous.current
    previous.current = items
    if (before && items) interrupt(newUrgent(before, items))
  }, [items])
}
