import { Button } from '@/shared/components/ui/button'

interface OrdersPagerProps {
  page: number
  hasNext: boolean
  onPageChange: (page: number) => void
}

// The backend gives no total: only whether there is a next page
export function OrdersPager({ page, hasNext, onPageChange }: OrdersPagerProps) {
  return (
    <div className="flex items-center justify-between gap-3 text-body-sm text-muted-foreground">
      <p aria-live="polite">Page {page}</p>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={!hasNext} onClick={() => onPageChange(page + 1)}>
          Next
        </Button>
      </div>
    </div>
  )
}
