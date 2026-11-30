import { CalendarDaysIcon, GraduationCapIcon, LayersIcon, ShoppingBagIcon, type LucideIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'

import type { BusinessType } from '../model/business'

// A module and the type named after it share an icon
const ICONS: Record<BusinessType, LucideIcon> = {
  APPOINTMENTS: CalendarDaysIcon,
  ORDERS: ShoppingBagIcon,
  CLASSES: GraduationCapIcon,
  MIXED: LayersIcon,
}

interface BusinessIconProps {
  kind: BusinessType // a module's value too
  className?: string
}

export function BusinessIcon({ kind, className }: BusinessIconProps) {
  const Icon = ICONS[kind]
  return <Icon aria-hidden="true" className={cn('size-5 text-muted-foreground', className)} />
}
