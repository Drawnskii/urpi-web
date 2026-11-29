import { useMatchRoute } from '@tanstack/react-router'

// Asks which chat is on screen, when it's needed (an alert arriving), not on every render
export function useViewedChat() {
  const matchRoute = useMatchRoute()

  return () => {
    const chat = matchRoute({ to: '/chats/$chatId' })
    return chat ? chat.chatId : undefined
  }
}
