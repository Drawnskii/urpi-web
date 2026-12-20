import { PlusIcon } from 'lucide-react'

import { Label } from '@/shared/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import { cn } from '@/shared/lib/utils'

// The action's own value in the list: no option takes it
const ACTION = 'labelled-select-action'

interface LabelledSelectProps<Value extends string> {
  id: string
  label: string
  value: Value
  options: Record<Value, string> // the labels, in the order they're offered
  onChange: (value: Value) => void
  className?: string // the field's width: 12rem unless said
  placeholder?: string // what it says with nothing picked
  // Offered under the options, for one that doesn't exist yet: the dialog it's in shows the form to add it
  action?: { label: string; onSelect: () => void }
}

// A labelled choice among a few options
export function LabelledSelect<Value extends string>({
  id,
  label,
  value,
  options,
  onChange,
  className,
  placeholder,
  action,
}: LabelledSelectProps<Value>) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={value}
        onValueChange={(picked) => (action && picked === ACTION ? action.onSelect() : onChange(picked as Value))}
      >
        <SelectTrigger id={id} className={cn('w-48', className)}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {Object.entries<string>(options).map(([option, text]) => (
            <SelectItem key={option} value={option}>
              {text}
            </SelectItem>
          ))}
          {action && (
            <>
              {Object.keys(options).length > 0 && <SelectSeparator />}
              <SelectItem value={ACTION}>
                <PlusIcon aria-hidden="true" />
                {action.label}
              </SelectItem>
            </>
          )}
        </SelectContent>
      </Select>
    </div>
  )
}
