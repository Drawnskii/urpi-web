import {
  CalendarDaysIcon,
  GraduationCapIcon,
  HandshakeIcon,
  LayersIcon,
  ShoppingBagIcon,
  type LucideIcon,
} from 'lucide-react'

import { cn } from '@/shared/lib/utils'

import type { BusinessModule, BusinessType } from '../model/business'

// A module and the type named after it share an icon
const ICONS: Record<BusinessType | BusinessModule, LucideIcon> = {
  APPOINTMENTS: CalendarDaysIcon,
  ORDERS: ShoppingBagIcon,
  CLASSES: GraduationCapIcon,
  MIXED: LayersIcon,
  CRM: HandshakeIcon,
}

interface BusinessIconProps {
  kind: BusinessType | BusinessModule
  className?: string
}

export function BusinessIcon({ kind, className }: BusinessIconProps) {
  const Icon = ICONS[kind]
  return <Icon aria-hidden="true" className={cn('size-5 text-muted-foreground', className)} />
}
