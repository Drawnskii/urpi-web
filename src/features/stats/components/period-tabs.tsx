import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'

import { PERIODS, type Period } from '../model/stats'

interface PeriodTabsProps {
  period: Period
  onChange: (period: Period) => void
}

// The days a page's numbers cover
export function PeriodTabs({ period, onChange }: PeriodTabsProps) {
  return (
    <Tabs value={period} onValueChange={(value) => onChange(value as Period)}>
      <TabsList>
        {PERIODS.map(({ value, label }) => (
          <TabsTrigger key={value} value={value}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
