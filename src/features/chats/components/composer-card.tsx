import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

interface ComposerCardProps {
  className?: string
  children: ReactNode
}

// The composer's one card, for a text and its actions or the notice in their place. It shows the
// focus ring the textarea gives up
export function ComposerCard({ className, children }: ComposerCardProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-1 rounded-xl border border-input bg-card p-2 shadow-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50',
        className,
      )}
    >
      {children}
    </div>
  )
}
