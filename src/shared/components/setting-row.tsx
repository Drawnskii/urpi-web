import type { ReactNode } from 'react'

interface SettingRowProps {
  label: string
  hint?: string // what it does, in a sentence
  children: ReactNode // the control: a switch, a select
}

// One setting of a list of them (a <ul>): what it is and what it does, its control at the right, or under it
// where both don't fit (a select on a phone)
export function SettingRow({ label, hint, children }: SettingRowProps) {
  return (
    <li className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
      <div className="flex min-w-52 flex-1 flex-col">
        <h3 className="text-body font-medium">{label}</h3>
        {hint && <p className="text-body-sm text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </li>
  )
}
