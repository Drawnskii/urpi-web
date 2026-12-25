import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'
import { formatTime } from '@/shared/lib'

import { useSendTestNotification } from '../api/notification-mutations'

// Sends a test the way every notification goes, and says whether it arrived
export function SendTestButton() {
  const test = useSendTestNotification()

  return (
    <div className="flex flex-col items-start gap-2">
      <Button type="button" variant="outline" disabled={test.isPending} onClick={() => test.mutate()}>
        {test.isPending ? t('Sending…') : t('Send a test')}
      </Button>
      {test.isError && (
        <p role="alert" className="text-body-sm text-destructive">
          {test.error.message}
        </p>
      )}
      {/* Always there, so screen readers hear what appears in it */}
      <output className="block text-body-sm">
        {test.data && t('Your test arrived at {time}.', { time: formatTime(test.data.updated_at) })}
        {test.data === null && t('Your test hasn’t arrived yet: notifications are delayed. Try again in a few minutes.')}
      </output>
    </div>
  )
}
