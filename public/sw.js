// Urpi's service worker (MVP 4.3): shows what's pushed, with the app closed too, and opens what's
// tapped. Plain JavaScript served as it is, sharing no code with the app, which answers its messages
// (features/notifications/hooks/use-push.ts)

const ANSWER_MS = 1000
const OPEN_FIELDS = ['type', 'tenant_id', 'chat_id', 'notification_id']

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))
self.addEventListener('push', (event) => event.waitUntil(show(event.data.json())))
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(open(event.notification.data))
})

// The app's windows, the last focused first
const appWindows = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true })

// A window's answer to a message; false when it gives none
function ask(client, message) {
  return new Promise((resolve) => {
    const channel = new MessageChannel()
    channel.port1.onmessage = (event) => resolve(event.data)
    setTimeout(() => resolve(false), ANSWER_MS)
    client.postMessage(message, [channel.port2])
  })
}

async function show(push) {
  const front = (await appWindows()).find((client) => client.focused)
  const isTold = front !== undefined && (await ask(front, { type: 'urpi-push', push }))
  // The app in front has said it, or shows that chat. Chrome and Firefox let such a push show
  // nothing; Safari would end the subscription, so there it arrives without a sound
  if (isTold && /Chrome\/|Firefox\//.test(self.navigator.userAgent)) return
  await self.registration.showNotification(push.title, {
    tag: `${push.type} ${push.entity_id}`, // a repeat replaces the one showing
    renotify: !isTold, // and sounds again
    silent: isTold,
    icon: '/icon-192.png',
    badge: '/badge.png',
    data: push,
  })
}

// An open window goes there itself, keeping what's typed in it; without one, a new window
async function open(push) {
  const fields = OPEN_FIELDS.filter((field) => push[field]).map((field) => [field, push[field]])
  const url = `/open-notification?${new URLSearchParams(fields)}`
  const [client] = await appWindows()
  if (client && (await ask(client, { type: 'urpi-open', url }))) return client.focus()
  return self.clients.openWindow(url)
}
