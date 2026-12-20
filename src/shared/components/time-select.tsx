import type { ComponentProps } from 'react'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { cn } from '@/shared/lib/utils'
import { timeOptions } from '@/shared/lib'

type TriggerProps = 'id' | 'aria-label' | 'aria-invalid' | 'aria-describedby' | 'className'

type TimeSelectProps = Pick<ComponentProps<typeof SelectTrigger>, TriggerProps> & {
  value: string // "HH:MM"
  onChange: (time: string) => void
  step?: number // minutes between the times offered
}

// A time of day picked from a list, read and written as "HH:MM" like the time input it stands for
export function TimeSelect({ value, onChange, step, className, ...props }: TimeSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={cn('w-28 tabular-nums', className)} {...props}>
        <SelectValue />
      </SelectTrigger>
      {/* min-w-0: the list's own minimum is wider than this trigger */}
      <SelectContent className="max-h-64 min-w-0">
        {timeOptions(value, step).map((time) => (
          <SelectItem key={time} value={time} className="tabular-nums">
            {time}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
