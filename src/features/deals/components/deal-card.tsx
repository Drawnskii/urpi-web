import { Link } from '@tanstack/react-router'
import { BotIcon, CalendarIcon, MessageSquareIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import type { Chat } from '@/features/chats'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { t } from '@/shared/i18n'
import { formatListTime, formatShortDate } from '@/shared/lib'
import { useWriteLock } from '@/shared/hooks'

import { dealClientLabel, dealValueLabel, type Deal, type Stage } from '../model/deal'

interface DealCardProps {
  deal: Deal
  ownerName: string | null
  chat: Chat | undefined // the client's newest chat; none for a prospect who never wrote
  handle?: ReactNode // what drags it (the board's grip); none on a phone
  stages?: Stage[] // with onMove: a stage select, where dragging is out (phones)
  onOpen: (deal: Deal) => void
  onMove?: (stage: Stage) => void
  className?: string
}

// One deal: what it is, who it's with, what it's worth, who has it, and when its client last wrote
export function DealCard({ deal, ownerName, chat, handle, stages, onOpen, onMove, className }: DealCardProps) {
  const lock = useWriteLock()
  const value = dealValueLabel(deal)
  const lastMessageAt = chat?.last_message?.created_at

  return (
    <Card size="sm" className={className}>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-start gap-1">
          {handle}
          <button
            type="button"
            onClick={() => onOpen(deal)}
            className="min-w-0 flex-1 rounded-sm text-left text-body font-medium outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="line-clamp-2">{deal.title}</span>
          </button>
        </div>
        <p className="flex items-center gap-1 text-body-sm text-muted-foreground">
          {deal.source === 'AGENT' && (
            <>
              <BotIcon aria-hidden="true" className="size-3 shrink-0" />
              <span className="sr-only">{t('Opened by the assistant.')}{' '}</span>
            </>
          )}
          <span className="truncate">{dealClientLabel(deal)}</span>
        </p>
        {(value || deal.expected_close_date) && (
          <div className="flex flex-wrap items-center gap-x-3 text-body-sm">
            {value && <span className="font-medium">{value}</span>}
            {deal.expected_close_date && (
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <CalendarIcon aria-hidden="true" className="size-3" />
                <span className="sr-only">{t('Expected close date')}{' '}</span>
                <time dateTime={deal.expected_close_date}>{formatShortDate(`${deal.expected_close_date}T00:00:00`)}</time>
              </span>
            )}
          </div>
        )}
        {deal.status === 'LOST' && deal.lost_reason && (
          <p className="text-body-sm text-muted-foreground">{t('Lost: {lost_reason}', { lost_reason: deal.lost_reason })}</p>
        )}
        <div className="flex items-center gap-2 text-body-sm text-muted-foreground">
          <span className="min-w-0 flex-1 truncate">{ownerName ?? t('No owner')}</span>
          {lastMessageAt && (
            <time dateTime={lastMessageAt} title={t('The last message in their chat')}>
              {formatListTime(lastMessageAt)}
            </time>
          )}
          {chat && (
            <Button asChild variant="ghost" size="icon-xs">
              <Link
                to="/chats/$chatId"
                params={{ chatId: chat.id }}
                aria-label={t('Open the chat with {dealClientLabel}', { dealClientLabel: dealClientLabel(deal) })}
              >
                <MessageSquareIcon aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
        {stages && onMove && (
          <Select
            value={deal.stage_id}
            disabled={lock !== null}
            onValueChange={(stageId) => {
              const stage = stages.find((candidate) => candidate.id === stageId)
              if (stage && stage.id !== deal.stage_id) onMove(stage)
            }}
          >
            <SelectTrigger size="sm" className="w-full" aria-label={t('Move {title} to a stage', { title: deal.title })}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {stages.map((stage) => (
                <SelectItem key={stage.id} value={stage.id}>
                  {stage.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </CardContent>
    </Card>
  )
}
