import { Button } from '@/shared/components/ui/button'

import { useEnroll } from '../api/platform-mutations'
import { CodeForm } from './code-form'

// The first time (or after a reset): the QR code for an authenticator app, then its first code. The factor is
// made on the button, not on showing the screen
export function CodeSetup() {
  const enroll = useEnroll()

  if (!enroll.data) {
    return (
      <>
        <Button type="button" disabled={enroll.isPending} onClick={() => enroll.mutate()}>
          Set up the code
        </Button>
        {enroll.isError && (
          <p role="alert" className="text-body-sm text-destructive">
            {enroll.error.message}
          </p>
        )}
      </>
    )
  }

  return (
    <>
      <img src={enroll.data.qr_code} alt="QR code to add Urpi Admin to your authenticator app" className="size-48 rounded-lg bg-white p-2" />
      <p className="max-w-xs text-body-sm text-muted-foreground">
        Can’t scan it? Type this key in the app: <code className="font-mono break-all text-foreground">{enroll.data.secret}</code>
      </p>
      <CodeForm />
    </>
  )
}
