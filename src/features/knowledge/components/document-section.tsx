import type { ReactNode } from 'react'

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card'

interface DocumentSectionProps {
  title: string
  description?: string
  action?: ReactNode // what a member who manages the agent can do: add, edit
  children: ReactNode
}

// One part of the document: a title, what it is for, and its content
export function DocumentSection({ title, description, action, children }: DocumentSectionProps) {
  return (
    <Card className="shrink-0">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
