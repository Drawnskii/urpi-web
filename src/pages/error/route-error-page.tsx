import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { useEffect } from 'react'

import { isApiError } from '@/shared/api'
import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

export function RouteErrorPage({ error }: ErrorComponentProps) {
  const router = useRouter()
  const queryErrorResetBoundary = useQueryErrorResetBoundary()

  // Lets "Try again" re-run the failed query instead of re-throwing the cached error
  useEffect(() => {
    queryErrorResetBoundary.reset()
  }, [queryErrorResetBoundary])

  const title = isApiError(error) && error.isNotFound ? t('Not found') : t('Something went wrong')

  return (
    <div role="alert" className="flex flex-1 flex-col items-start gap-3 p-6">
      <h1>{title}</h1>
      <p className="text-muted-foreground">{error instanceof Error ? error.message : String(error)}</p>
      <Button type="button" variant="outline" onClick={() => router.invalidate()}>
        {t('Try again')}
      </Button>
    </div>
  )
}
