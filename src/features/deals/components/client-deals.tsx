import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { Badge } from '@/shared/components/ui/badge'
import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

import { dealQueries } from '../api/deal-queries'

interface ClientDealsProps {
  clientId: string
  phoneNumber: string // what the board is searched by, to show only this client's
  titled?: boolean // false: where a card already names the section (the client's page), and no rule above it
}

// A client's deals in every stage, for their info in a chat or their page. Reads only while it's on screen
export function ClientDeals({ clientId, phoneNumber, titled = true }: ClientDealsProps) {
  const { data: deals, isPending, isError } = useQuery(dealQueries.ofClient(clientId))
  const { data: stages } = useQuery(dealQueries.pipeline({}))

  return (
    <section aria-label={t('Deals')} className={cn('flex flex-col gap-1.5', titled && 'mt-3 border-t pt-3')}>
      {titled && <h4 className="font-medium">{t('Deals')}</h4>}
      {isPending && <p className="text-muted-foreground">{t('Loading…')}</p>}
      {isError && <p className="text-destructive">{t('The deals could not be loaded.')}</p>}
      {deals?.length === 0 && <p className="text-muted-foreground">{t('No deals yet')}</p>}
      {deals && deals.length > 0 && (
        <>
          <ul className="flex flex-col gap-1">
            {deals.map((deal) => (
              <li key={deal.id} className="flex items-center justify-between gap-3">
                <span className="truncate">{deal.title}</span>
                <Badge variant="secondary" className="shrink-0">
                  {stages?.find((stage) => stage.id === deal.stage_id)?.name ?? deal.status}
                </Badge>
              </li>
            ))}
          </ul>
          <Link to="/deals" search={{ view: 'board', q: phoneNumber, page: 1 }} className="underline underline-offset-4 hover:text-foreground">
            {t('See them on the board')}
          </Link>
        </>
      )}
    </section>
  )
}
