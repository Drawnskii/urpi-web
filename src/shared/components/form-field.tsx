import type { ReactNode } from 'react'

import { Label } from '@/shared/components/ui/label'
import { cn } from '@/shared/lib/utils'

interface FormFieldProps {
  id: string // the control's: it takes aria-describedby={`${id}-note`} to be read with what is said below it
  label: string
  hint?: string // what the field takes
  error?: string // what is wrong with it, instead of the hint
  children: ReactNode // the control
}

// A form's field: its label, the control, and below it the hint or, when it is wrong, the error
export function FormField({ id, label, hint, error, children }: FormFieldProps) {
  const note = error ?? hint
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {note && (
        <p id={`${id}-note`} className={cn('text-body-sm', error ? 'text-destructive' : 'text-muted-foreground')}>
          {note}
        </p>
      )}
    </div>
  )
}
