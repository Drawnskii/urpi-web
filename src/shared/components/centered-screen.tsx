import type { ReactNode } from 'react'

import { useDocumentTitle } from '@/shared/hooks'

import { CombinationMark } from './brand/combination-mark'

interface CenteredScreenProps {
  title: string
  text: string
  children: ReactNode // what to do next
}

// A screen with one thing to do, outside any shell (so it is the page's <main>): the logo, what happened and
// the way on
export function CenteredScreen({ title, text, children }: CenteredScreenProps) {
  useDocumentTitle(title)

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 text-center">
      <CombinationMark className="h-12 w-auto text-primary" aria-hidden="true" />
      <div className="flex max-w-md flex-col gap-2">
        <h1>{title}</h1>
        <p className="text-muted-foreground">{text}</p>
      </div>
      {children}
    </main>
  )
}
