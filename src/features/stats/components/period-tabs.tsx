import { ViewTabs } from '@/shared/components/view-tabs'
import { t } from '@/shared/i18n'

import { PERIODS, type Period } from '../model/stats'

interface PeriodTabsProps {
  period: Period
  onChange: (period: Period) => void
}

// The days a page's numbers cover
export function PeriodTabs({ period, onChange }: PeriodTabsProps) {
  return <ViewTabs label={t('Period')} value={period} options={PERIODS} onChange={onChange} />
}
