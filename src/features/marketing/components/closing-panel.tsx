import type { ReactNode } from 'react'

import './backdrops.css'

interface ClosingPanelProps {
  children: ReactNode
}

/** One drawn backdrop behind the last call and the footer. They stay two sections, side by side */
export function ClosingPanel({ children }: ClosingPanelProps) {
  // dark: the panel is deep teal in both themes, so what sits on it takes the dark roles
  return <div className="closing-panel dark relative isolate text-foreground">{children}</div>
}
