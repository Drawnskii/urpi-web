import { Link } from '@tanstack/react-router'
import { InfoIcon } from 'lucide-react'
import type { MouseEvent, ReactNode } from 'react'

import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from '@/shared/components/ui/popover'
import { useHoverPopover } from '@/shared/hooks'
import { t } from '@/shared/i18n'

// Lives inside the chat's link: clicks must neither follow it nor reach it from the portal
function keepOffTheLink(event: MouseEvent) {
  event.preventDefault()
  event.stopPropagation()
}

interface ClientInfoPopoverProps {
  clientId: string
  name: string | null   // the tenant's name for the client, else their WhatsApp name
  phoneNumber: string
  children?: ReactNode // more about the client, from a feature this one doesn't know (their deals)
}

// The client's details (never the chat's): more than the list row has room for. Opens on hover,
// or a click (touch screens, keyboard)
export function ClientInfoPopover({ clientId, name, phoneNumber, children }: ClientInfoPopoverProps) {
  const popover = useHoverPopover()

  return (
    <Popover {...popover.root}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={t('Client: {name}, {phoneNumber}', { name: name ?? t('no name yet'), phoneNumber })}
          className="inline-flex shrink-0 touch-target text-muted-foreground transition-colors hover:text-foreground"
          {...popover.trigger}
          onClick={(event) => {
            keepOffTheLink(event)
            popover.trigger.onClick(event)
          }}
        >
          <InfoIcon aria-hidden="true" className="size-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end" // the icon is at the row's right edge: the card opens toward the list
        className="w-auto min-w-56"
        {...popover.content}
        onClick={keepOffTheLink}
      >
        <PopoverHeader>
          <PopoverTitle>{t('Client')}</PopoverTitle>
        </PopoverHeader>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt className="text-muted-foreground">{t('Name')}</dt>
          <dd>{name ?? t('No name yet')}</dd>
          <dt className="text-muted-foreground">{t('Phone')}</dt>
          <dd className="tabular-nums">{phoneNumber}</dd>
        </dl>
        <Link to="/clients/$clientId" params={{ clientId }} className="mt-2 inline-block underline underline-offset-4">
          {t('Open the client’s page')}
        </Link>
        {children}
      </PopoverContent>
    </Popover>
  )
}
