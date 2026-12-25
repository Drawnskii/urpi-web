import { ArrowLeftIcon, XIcon } from 'lucide-react'
import type { ReactNode, SubmitEvent } from 'react'

import {
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/shared/components/ui/alert-dialog'
import { Button } from '@/shared/components/ui/button'
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog'
import { t } from '@/shared/i18n'

interface DialogViewProps {
  title: string
  description: ReactNode
  alert?: boolean // inside an AlertDialog (a confirmation) instead of a Dialog
  onBack?: () => void // a view inside another dialog: the arrow before the title returns to it
  onCancel: () => void // Cancel (or Close), and the X of an alert; a view inside another one returns to it
  cancelLabel?: string // "Cancel" with something to submit, "Close" without
  submit?: {
    label: string
    pendingLabel?: string
    isPending?: boolean
    destructive?: boolean
    onSubmit: () => void
  }
  error?: string
  children?: ReactNode // the body: text or a form's fields
}

const PARTS = {
  dialog: { Title: DialogTitle, Description: DialogDescription },
  alert: { Title: AlertDialogTitle, Description: AlertDialogDescription },
}

// What every dialog shows inside its content, so they all look alike: the title with its description
// below, the body, and the bar of buttons at the bottom. The dialog's own X comes with `DialogContent`;
// an alert gets its own here
export function DialogView({
  title,
  description,
  alert = false,
  onBack,
  onCancel,
  cancelLabel,
  submit,
  error,
  children,
}: DialogViewProps) {
  const { Title, Description } = PARTS[alert ? 'alert' : 'dialog']
  const isPending = submit?.isPending ?? false

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    event.stopPropagation() // a dialog is a portal, but React still bubbles its events to the form it sits in
    submit?.onSubmit()
  }

  const view = (
    <>
      <DialogHeader className="pr-8">
        <div className="flex items-center gap-2">
          {onBack && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="-my-1 -ml-2"
              aria-label={t('Back')}
              data-back
              disabled={isPending}
              onClick={onBack}
            >
              <ArrowLeftIcon aria-hidden="true" />
            </Button>
          )}
          <Title>{title}</Title>
        </div>
        <Description asChild>
          <div className="flex flex-col gap-2">{description}</div>
        </Description>
      </DialogHeader>
      {children}
      {error && (
        <p role="alert" className="text-body-sm text-destructive">
          {error}
        </p>
      )}
      <DialogFooter>
        {alert ? (
          <AlertDialogCancel disabled={isPending}>{cancelLabel ?? t('Cancel')}</AlertDialogCancel>
        ) : (
          <Button type="button" variant="outline" disabled={isPending} onClick={onCancel}>
            {cancelLabel ?? (submit ? t('Cancel') : t('Close'))}
          </Button>
        )}
        {submit && (
          <Button type="submit" variant={submit.destructive ? 'destructive' : 'default'} disabled={isPending}>
            {isPending ? (submit.pendingLabel ?? submit.label) : submit.label}
          </Button>
        )}
      </DialogFooter>
      {alert && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="absolute top-2 right-2"
          aria-label={t('Close')}
          disabled={isPending}
          onClick={onCancel}
        >
          <XIcon aria-hidden="true" />
        </Button>
      )}
    </>
  )

  return submit ? (
    <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-4">
      {view}
    </form>
  ) : (
    <div className="grid grid-cols-1 gap-4">{view}</div>
  )
}
