import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

interface PagerProps {
  page: number // from 1
  hasNext: boolean // the backend gives no total: only whether there is a next page
  onPageChange: (page: number) => void
}

// "Page 3", Previous and Next: under a list the backend pages without a total
export function Pager({ page, hasNext, onPageChange }: PagerProps) {
  return (
    <div className="flex items-center justify-between gap-3 text-body-sm text-muted-foreground">
      <p aria-live="polite">{t('Page {page}', { page })}</p>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          {t('Previous')}
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={!hasNext} onClick={() => onPageChange(page + 1)}>
          {t('Next')}
        </Button>
      </div>
    </div>
  )
}
