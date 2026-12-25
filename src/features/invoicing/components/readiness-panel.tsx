import { useQuery } from '@tanstack/react-query'
import { CheckIcon, XIcon } from 'lucide-react'
import { useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { AlertDialog, AlertDialogContent } from '@/shared/components/ui/alert-dialog'
import { Button } from '@/shared/components/ui/button'
import { formatDateTime } from '@/shared/lib'

import { useSendTestInvoice, useSetEnvironment } from '../api/invoicing-mutations'
import { invoicingQueries } from '../api/invoicing-queries'
import { isSettled, STATUS_LABELS } from '../model/invoicing'
import { readiness, type Setup } from '../model/setup'

// What production still needs, the test against the SRI's test service and the switch between the two
export function ReadinessPanel({ setup }: { setup: Setup }) {
  const sendTest = useSendTestInvoice()
  const [testId, setTestId] = useState<string>()
  const { data: test } = useQuery({ ...invoicingQueries.test(testId ?? ''), enabled: testId !== undefined })
  const change = useSetEnvironment()
  const [isConfirming, setIsConfirming] = useState(false)
  const isProduction = setup.environment === 2
  const isReady = setup.problems.length === 0 && setup.tested

  function closeConfirmation() {
    setIsConfirming(false)
    change.reset()
  }

  return (
    <section aria-labelledby="readiness-title" className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <h2 id="readiness-title" className="text-h4">
        {isProduction ? 'In production' : 'In testing'}
      </h2>
      <p className="text-body-sm text-muted-foreground">
        {isProduction && setup.production_since
          ? `Invoices count for the SRI since ${formatDateTime(setup.production_since)}.`
          : 'Invoices go to the SRI’s test service and count for nothing.'}
      </p>
      <ul className="flex flex-col gap-1 text-body-sm">
        {readiness(setup).map(({ label, isDone }) => (
          <li key={label} className="flex items-center gap-2">
            {isDone ? (
              <CheckIcon aria-label="Done" className="size-4 text-primary dark:text-secondary" />
            ) : (
              <XIcon aria-label="Missing" className="size-4 text-destructive" />
            )}
            {label}
          </li>
        ))}
      </ul>
      {test && (
        <output className="text-body-sm">
          Test invoice {test.number}: {STATUS_LABELS[test.status]}
          {!isSettled(test) && '…'} {test.messages.join(' ')}
        </output>
      )}
      {(sendTest.error || (!isConfirming && change.error)) && (
        <p role="alert" className="text-body-sm text-destructive">
          {(sendTest.error ?? change.error)?.message}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {/* A test always goes to the test service, whichever is in use */}
        <Button
          type="button"
          variant="outline"
          disabled={setup.problems.length > 0 || sendTest.isPending}
          onClick={() => sendTest.mutate(undefined, { onSuccess: (invoice) => setTestId(invoice.invoice_id) })}
        >
          {sendTest.isPending ? 'Sending…' : 'Send a test invoice'}
        </Button>
        {isProduction ? (
          <Button type="button" variant="ghost" disabled={change.isPending} onClick={() => change.mutate(1)}>
            Back to testing
          </Button>
        ) : (
          <Button type="button" disabled={!isReady} onClick={() => setIsConfirming(true)}>
            Switch to production
          </Button>
        )}
      </div>
      <AlertDialog open={isConfirming} onOpenChange={(open) => !open && !change.isPending && closeConfirmation()}>
        <AlertDialogContent>
          <DialogView
            alert
            title="Switch to production?"
            description="From now on invoices are real tax documents. Only payments made after this are invoiced by themselves."
            onCancel={closeConfirmation}
            error={change.error?.message}
            submit={{
              label: 'Switch',
              pendingLabel: 'Switching…',
              isPending: change.isPending,
              onSubmit: () => change.mutate(2, { onSuccess: closeConfirmation }),
            }}
          />
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
