import { useQuery } from '@tanstack/react-query'

import { isSupport, useCurrentTenant } from '@/features/tenants'
import { isApiError } from '@/shared/api'
import { Button } from '@/shared/components/ui/button'
import { useConnectionLock, WriteLockContext } from '@/shared/hooks'
import { t } from '@/shared/i18n'

import { useFinishWhatsAppConnection } from '../api/whatsapp-connection-mutations'
import { whatsAppConnectionQueries } from '../api/whatsapp-connection-queries'
import { useEmbeddedSignup, type SignupInterruption } from '../hooks/use-embedded-signup'
import { connectErrorText } from '../model/connect-error'
import { DisconnectWhatsApp } from './disconnect-whatsapp'

function interruptionText(interruption: Exclude<SignupInterruption, { kind: 'failed' }>) {
  if (interruption.kind === 'incomplete') {
    return t('Signup finished without a phone number. Start again and pick or add one.')
  }
  return interruption.step
    ? t('Signup was closed at "{step}". Start again whenever you\'re ready.', { step: interruption.step })
    : t('Signup was closed. Start again whenever you\'re ready.')
}

export function ConnectWhatsApp() {
  const lock = useConnectionLock()
  const signup = useEmbeddedSignup()
  const tenant = useCurrentTenant()
  const finish = useFinishWhatsAppConnection()
  // The tenant's number, from the backend; connect and retry write their result here too.
  // If it can't be read, connecting stays possible: the backend still refuses a second number (409)
  const current = useQuery(whatsAppConnectionQueries.detail())
  const connection = current.data

  // The latest attempt: a retry, once there is one, replaces the popup's result
  const attempt = finish.isIdle ? signup.connection : finish
  const error = attempt.error
  const isBusy = signup.isInPopup || attempt.isPending
  // The stream shows the number CONNECTING while this tab's own connect is still running: not stuck yet
  const isSigningUp = signup.isInPopup || signup.connection.isPending
  const isConnected = connection?.status === 'ACTIVE'
  // CONNECTING: the number is saved and Meta's setup is unfinished: retry it, don't start over
  const isConnecting = connection?.status === 'CONNECTING'

  // The last attempt's result or error belongs to the number that's gone
  function handleDisconnected() {
    finish.reset()
    signup.connection.reset()
  }

  if (!signup.isConfigured) {
    return (
      <p role="alert" className="text-body-sm text-destructive">
        {t('Embedded Signup isn\'t configured. Set VITE_WHATSAPP_APP_ID and VITE_WHATSAPP_EMBEDDED_SIGNUP_CONFIG_ID in .env (the backend\'s Meta app and its Embedded Signup configuration).')}
      </p>
    )
  }

  const label = current.isPending
    ? t('Checking…')
    : isConnected
      ? t('WhatsApp connected')
      : signup.isInPopup
        ? t('Waiting for Meta…')
        : attempt.isPending
          ? t('Connecting…')
          : t('Connect WhatsApp')

  // Meta failed a step after the number was saved: a retry finishes it, no new popup
  const canRetry = (isConnecting && !isSigningUp) || (isApiError(error) && error.isBadGateway)

  return (
    <WriteLockContext value={lock}>
      <div className="flex flex-col items-start gap-2">
        <Button
          writes
          type="button"
          onClick={signup.start}
          disabled={current.isPending || isConnected || isConnecting || !signup.isReady || isBusy}
        >
          {label}
        </Button>

        {isConnected ? (
          <p>{t('Connected: {phone_number}', { phone_number: connection.phone_number })}</p>
        ) : (
          <>
            {!signup.isReady && !signup.sdkError && <p className="text-body-sm text-muted-foreground">{t('Loading Meta\'s signup…')}</p>}
            {signup.sdkError && <p role="alert" className="text-body-sm text-destructive">{signup.sdkError}</p>}
            {signup.interruption?.kind === 'failed' ? (
              <div role="alert" className="flex flex-col gap-1">
                <p className="text-body-sm text-destructive">
                  {signup.interruption.error.message
                    ? t('Meta stopped the signup: {message}', { message: signup.interruption.error.message })
                    : t('Meta stopped the signup.')}
                </p>
                {(signup.interruption.error.code || signup.interruption.error.sessionId) && (
                  <small className="text-muted-foreground">
                    {t('{details} (Meta\'s support asks for these)', { details: [
                      signup.interruption.error.code && t('Error code {code}', { code: signup.interruption.error.code }),
                      signup.interruption.error.sessionId && t('Session {sessionId}', { sessionId: signup.interruption.error.sessionId }),
                    ]
                      .filter(Boolean)
                      .join(' · ') })}
                  </small>
                )}
              </div>
            ) : (
              signup.interruption && (
                <p className="text-body-sm text-muted-foreground">{interruptionText(signup.interruption)}</p>
              )
            )}
            {isConnecting && !isSigningUp && (
              <p>{t('Your number {phone_number} is saved, but Meta hasn\'t finished setting it up.', { phone_number: connection.phone_number })}</p>
            )}
            {error && <p role="alert" className="text-body-sm text-destructive">{connectErrorText(error)}</p>}
          </>
        )}

        {canRetry && !isConnected && (
          <Button writes type="button" variant="outline" onClick={() => finish.mutate()} disabled={isBusy}>
            {t('Retry')}
          </Button>
        )}

        {/* CONNECTING too: a number Meta never finished can be dropped and connected again */}
        {connection && !isBusy && !isSupport(tenant) && (
          <DisconnectWhatsApp connection={connection} onDisconnected={handleDisconnected} />
        )}
      </div>
    </WriteLockContext>
  )
}
