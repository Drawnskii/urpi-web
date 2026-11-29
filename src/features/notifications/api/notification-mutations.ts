import { useMutation, useQueryClient } from '@tanstack/react-query'

import {
  findTest,
  withChoice,
  type NotificationChoice,
  type NotificationSettings,
  type QuietHours,
} from '../model/notification'
import { notificationApi } from './notification-api'
import { notificationKeys } from './notification-queries'
import { turnOffPush, turnOnPush } from './push'

// The notifier takes a queued test within about a second
const TEST_CHECKS = 15
const TEST_CHECK_MS = 1000

// Optimistic: a switch that waits looks stuck. One at a time, so the last click is what's saved
export function useChangeNotificationChoice() {
  const queryClient = useQueryClient()
  const queryKey = notificationKeys.settings()

  function show(choice: NotificationChoice) {
    queryClient.setQueryData<NotificationSettings>(queryKey, (settings) => settings && withChoice(settings, choice))
  }

  return useMutation({
    mutationFn: notificationApi.changeChoice,
    scope: { id: 'notification-choices' },
    onMutate: async (choice) => {
      await queryClient.cancelQueries({ queryKey })
      show(choice)
    },
    // Only this switch goes back: others changed meanwhile keep their state
    onError: (_error, choice) => show({ ...choice, enabled: !choice.enabled }),
  })
}

export function useChangeQuietHours() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: notificationApi.changeQuietHours,
    onSuccess: (_nothing, quietHours: QuietHours | null) => {
      queryClient.setQueryData<NotificationSettings>(
        notificationKeys.settings(),
        (settings) => settings && { ...settings, quiet_hours: quietHours },
      )
    },
  })
}

// One notification, or all of them with null. The server also pushes the changed list; reading it
// again covers a stream that is reconnecting
export function useMarkNotificationsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (notificationId: string | null) =>
      notificationId === null ? notificationApi.markAllRead() : notificationApi.markRead(notificationId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationKeys.feed() }),
  })
}

// Turning push on or off reads this browser's state again, whatever happened
function usePushChange<Input>(change: (input: Input) => Promise<void>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: change,
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationKeys.push() }),
  })
}

export const useTurnOnPush = () => usePushChange(turnOnPush)
export const useTurnOffPush = () => usePushChange<void>(turnOffPush)

// Sends a test and waits for it to arrive: its notification, or null when it hasn't after 15 s
export function useSendTestNotification() {
  return useMutation({
    mutationFn: async () => {
      const { queued_at } = await notificationApi.sendTest()
      for (let check = 0; check < TEST_CHECKS; check++) {
        await new Promise((resolve) => setTimeout(resolve, TEST_CHECK_MS))
        const arrived = findTest((await notificationApi.feed()).items, queued_at)
        if (arrived) return arrived
      }
      return null
    },
  })
}
