import { Badge } from '@/shared/components/ui/badge'
import { t } from '@/shared/i18n'

// Search catches up with an edit in a few seconds: until then the agent may still answer from the text before it
export function SearchUpdatingBadge() {
  return (
    <Badge asChild variant="secondary">
      <output>{t('Updating search…')}</output>
    </Badge>
  )
}
