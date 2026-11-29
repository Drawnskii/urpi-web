// This browser's side of Web Push

import { getPushOwner } from './device-store'
import { pushState } from './push'

// The browser's push subscription; null: none, or no service worker
export async function browserSubscription() {
  const registration = await navigator.serviceWorker?.getRegistration()
  return (await registration?.pushManager.getSubscription()) ?? null
}

export async function readPushState() {
  const isSupported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
  return pushState({
    isSupported,
    // iPads say they're Macs, with a touch screen
    isIos:
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1),
    isInstalled: window.matchMedia('(display-mode: standalone)').matches,
    permission: isSupported ? Notification.permission : null,
    isSubscribed: isSupported && getPushOwner() !== null && (await browserSubscription()) !== null,
  })
}

// publicKey: the server's (VAPID), the only one that may push to this subscription
export async function subscribeBrowser(publicKey: string) {
  const registration = await navigator.serviceWorker.ready
  return registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey })
}
