import { Badge } from '@/shared/components/ui/badge'

import type { ChangeReview, ChangeRow } from '../model/change-set'

const OP_LABELS = { NEW: 'New', CHANGE: 'Changes', REMOVE: 'Removes', OFF: 'Switches off' } as const
const OP_VARIANTS = { NEW: 'default', CHANGE: 'secondary', REMOVE: 'destructive', OFF: 'destructive' } as const

function Row({ row }: { row: ChangeRow }) {
  return (
    <li className="flex flex-col gap-1 py-2">
      <div className="flex items-center gap-2">
        <Badge variant={OP_VARIANTS[row.op]}>{OP_LABELS[row.op]}</Badge>
        <span className="min-w-0 flex-1 font-medium">{row.title}</span>
      </div>
      {row.details.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 pl-1 text-body-sm">
          {row.details.map((detail) => (
            <div key={detail.label} className="contents">
              {/* A profile field's row is already named by it */}
              <dt className="text-muted-foreground">{detail.label === row.title ? '' : detail.label}</dt>
              <dd className="wrap-break-word">
                {detail.before !== undefined && (
                  <>
                    <span className="text-muted-foreground line-through">{detail.before}</span>
                    <span aria-label="becomes"> → </span>
                  </>
                )}
                {detail.after}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </li>
  )
}

const GROUPS: { key: keyof ChangeReview; title: string }[] = [
  { key: 'business', title: 'Kind of business' },
  { key: 'profile', title: 'The business' },
  { key: 'hours', title: 'Opening hours' },
  { key: 'classes', title: 'Classes and plans' },
  { key: 'payments', title: 'How you get paid' },
  { key: 'items', title: 'Products and services' },
  { key: 'entries', title: 'Questions, policies and story' },
]

// What a proposal would do, by part of the document
export function ChangeReviewList({ review }: { review: ChangeReview }) {
  return (
    <div className="flex flex-col gap-3">
      {GROUPS.filter(({ key }) => review[key].length > 0).map(({ key, title }) => (
        <section key={key} aria-label={title}>
          <h4 className="text-body-sm font-medium text-muted-foreground">{title}</h4>
          <ul className="divide-y">
            {review[key].map((row, index) => (
              <Row key={`${row.title}-${index}`} row={row} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
