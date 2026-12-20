import type { ReactNode } from 'react'

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { cn } from '@/shared/lib/utils'

interface DocumentSectionProps {
  title: string
  description?: string
  action?: ReactNode // what a member who manages the agent can do: add, edit
  flat?: boolean // inside a panel: a section of it, with no card around
  children: ReactNode
}

// One part of the document: a title, what it is for, and its content
export function DocumentSection({ title, description, action, flat = false, children }: DocumentSectionProps) {
  return (
    <Card className={cn('shrink-0', flat && 'bg-transparent py-0 ring-0 *:px-0')}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
