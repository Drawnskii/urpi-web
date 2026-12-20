import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'

import { useAdminLocation } from '../hooks/use-admin-location'
import { navigate } from '../model/location'
import { PLATFORM_PERIODS, platformRange, type PlatformPeriod } from '../model/platform-stats'
import { BusinessNumbers } from './business-numbers'
import { CostNumbers } from './cost-numbers'
import { OperationNumbers } from './operation-numbers'

const DEFAULT_PERIOD: PlatformPeriod = '30d'

function periodOf(value: string | null): PlatformPeriod {
  return PLATFORM_PERIODS.find((each) => each.value === value)?.value ?? DEFAULT_PERIOD
}

// The platform's numbers in three sections: the businesses, what they cost and how the platform is running. The days
// chosen (kept in the address) cover the first and the last; the costs are always this month's
export function PlatformStats() {
  const { searchParams } = useAdminLocation()
  const period = periodOf(searchParams.get('period'))
  const range = platformRange(period)

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>Statistics</h1>
        <Tabs value={period} onValueChange={(value) => navigate(`/stats?period=${value}`, { replace: true })}>
          <TabsList>
            {PLATFORM_PERIODS.map(({ value, label }) => (
              <TabsTrigger key={value} value={value}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      <section aria-labelledby="business-title" className="flex flex-col gap-3">
        <h2 id="business-title" className="text-h3">
          Businesses
        </h2>
        <BusinessNumbers range={range} />
      </section>
      <section aria-labelledby="costs-title" className="flex flex-col gap-3">
        <h2 id="costs-title" className="text-h3">
          Costs and margin
        </h2>
        <CostNumbers />
      </section>
      <section aria-labelledby="operations-title" className="flex flex-col gap-3">
        <h2 id="operations-title" className="text-h3">
          Operations
        </h2>
        <OperationNumbers range={range} />
      </section>
    </div>
  )
}
