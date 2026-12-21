import type { ReactNode } from 'react'

import { CombinationMark } from '@/shared/components/brand/combination-mark'

// The top of every public page: the logo home, and what the page puts on the right (the other language)
export function PageHeader({ homeHref, children }: { homeHref: string; children?: ReactNode }) {
  return (
    <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
      <a href={homeHref} aria-label="Urpi home" className="inline-flex items-center">
        <CombinationMark className="h-11 w-auto overflow-visible text-primary dark:text-sidebar-foreground" aria-hidden="true" />
      </a>
      {children}
    </header>
  )
}
