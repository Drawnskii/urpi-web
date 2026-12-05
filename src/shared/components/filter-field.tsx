import type { ComponentProps } from 'react'

import { DebouncedInput } from '@/shared/components/debounced-input'
import { Label } from '@/shared/components/ui/label'

interface FilterFieldProps extends Pick<ComponentProps<typeof DebouncedInput>, 'inputMode' | 'placeholder'> {
  id: string
  label: string
  value: string | undefined
  onCommit: (value: string) => void
}

// A filter's labelled text field: its value reaches the address after a pause (see DebouncedInput)
export function FilterField({ id, label, value, onCommit, ...props }: FilterFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <DebouncedInput id={id} value={value ?? ''} onCommit={onCommit} {...props} />
    </div>
  )
}
