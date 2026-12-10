import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { cn } from '@/shared/lib/utils'

interface LabelledSelectProps<Value extends string> {
  id: string
  label: string
  value: Value
  options: Record<Value, string> // the labels, in the order they're offered
  onChange: (value: Value) => void
  className?: string // the field's width: 12rem unless said
}

// A labelled choice among a few options
export function LabelledSelect<Value extends string>({
  id,
  label,
  value,
  options,
  onChange,
  className,
}: LabelledSelectProps<Value>) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={(picked) => onChange(picked as Value)}>
        <SelectTrigger id={id} className={cn('w-48', className)}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries<string>(options).map(([option, text]) => (
            <SelectItem key={option} value={option}>
              {text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
