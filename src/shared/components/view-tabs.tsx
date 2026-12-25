import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'

interface ViewTabsProps<T extends string> {
  /** What the tabs choose between, for screen readers */
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
  className?: string
  triggerClassName?: string
}

// Tabs that switch what is around them, with no TabsContent: each would be announced as controlling a panel
// that isn't there, so none claims one
export function ViewTabs<T extends string>({ label, value, options, onChange, className, triggerClassName }: ViewTabsProps<T>) {
  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as T)} className={className}>
      <TabsList aria-label={label}>
        {options.map((option) => (
          <TabsTrigger key={option.value} value={option.value} aria-controls={undefined} className={triggerClassName}>
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
