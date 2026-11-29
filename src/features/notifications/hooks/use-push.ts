import { useRouter } from '@tanstack/react-router'
import { useEffect, useEffectEvent } from 'react'

import { getCurrentTenantId } from '@/features/tenants'

import { syncPush } from '../api/push'
import { isToldInApp, type WorkerMessage } from '../model/push'
import { useViewedChat } from './use-viewed-chat'

// The open app's side of Web Push: keeps this browser's subscription right, and answers the service
// worker about a push that arrived or was tapped
export function usePush(userId: string) {
  const router = useRouter()
  const viewedChat = useViewedChat()

  useEffect(() => {
    // A failure is tried again on the next load
    void syncPush(userId).catch(() => {})
  }, [userId])

  const answer = useEffectEvent(({ data, ports }: MessageEvent<WorkerMessage>) => {
    if (data.type === 'urpi-open') {
      router.history.push(data.url)
      ports[0].postMessage(true)
    } else {
      ports[0].postMessage(isToldInApp(data.push, { tenantId: getCurrentTenantId(), viewedChatId: viewedChat() }))
    }
  })

  useEffect(() => {
    const worker = navigator.serviceWorker
    if (!worker) return
    const listen = (event: MessageEvent<WorkerMessage>) => answer(event)
    worker.addEventListener('message', listen)
    worker.startMessages()
    return () => worker.removeEventListener('message', listen)
  }, [])
}
