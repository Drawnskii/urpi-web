import { CheckIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { MessageBubble, type Message } from '@/features/chats'
import { Avatar, AvatarGroup } from '@/shared/components/ui/avatar'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Progress } from '@/shared/components/ui/progress'
import { t } from '@/shared/i18n'
import { timeLabel } from '@/shared/lib'

import type { UseCaseId } from '../model/use-case'
import { MockPortrait } from './mock-portrait'

// Everything here is made up: a moment of the dashboard for each use case

const message = (id: string, sender_type: Message['sender_type'], content: string): Message => ({
  id,
  sender_type,
  sender_tenant_member_id: null,
  content,
  type: 'TEXT',
  payload: {},
  status: sender_type === 'AGENT' ? 'READ' : null,
  failure_reason: null,
  failure_code: null,
  created_at: '2026-11-22T23:48:00',
})

const PREVIEWS: Record<UseCaseId, ReactNode> = {
  'client-support': (
    <ul className="flex w-full flex-col gap-3">
      <MessageBubble chatId="use-case" message={message('question', 'CLIENT', t('Are you open tomorrow?'))} />
      <MessageBubble chatId="use-case" message={message('answer', 'AGENT', t('Yes, from 9 to 6.'))} />
    </ul>
  ),
  bookings: (
    <Panel title={t('Thursday')} badge={t('Booked')}>
      <div className="grid grid-cols-2 gap-2">
        {['09:00', '11:30', '15:00', '16:30'].map((time) => (
          <Button key={time} asChild size="sm" variant={time === '15:00' ? 'default' : 'outline'}>
            <span>{timeLabel(time)}</span>
          </Button>
        ))}
      </div>
    </Panel>
  ),
  orders: (
    <Panel title={t('Order 1042')} badge={t('Confirmed')}>
      <Line label={t('2 × Lasagna')} value="$18.00" />
      <Line label={t('1 × Lemonade')} value="$2.50" />
      <div className="border-t pt-2 font-medium">
        <Line label={t('Total')} value="$20.50" />
      </div>
    </Panel>
  ),
  enrollments: (
    <Panel title={t('Pilates')} badge={t('Full')}>
      <AvatarGroup>
        {[0, 1, 2, 3, 4, 5].map((student) => (
          <Avatar key={student} className="overflow-hidden">
            <MockPortrait variant={student} />
          </Avatar>
        ))}
      </AvatarGroup>
      <Progress value={100} />
      <Line label={t('12 of 12 seats')} value={t('3 waiting')} />
    </Panel>
  ),
  payments: (
    <Panel title={t('Transfer')} badge={t('To confirm')}>
      <span className="font-heading text-h2">$24.50</span>
      <Button asChild>
        <span>
          <CheckIcon data-icon="inline-start" />
          {t('Confirm')}
        </span>
      </Button>
    </Panel>
  ),
  leads: (
    <Panel title={t('Catering')} badge={t('Quoted')}>
      <Line label="Carla Ruiz" value="$320" />
      <Progress value={66} />
    </Panel>
  ),
}

interface PanelProps {
  title: string
  badge: string
  children: ReactNode
}

function Panel({ title, badge, children }: PanelProps) {
  return (
    <Card className="w-60 shadow-2xl">
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-heading text-h4">{title}</span>
          <Badge variant="secondary">{badge}</Badge>
        </div>
        {children}
      </CardContent>
    </Card>
  )
}

interface LineProps {
  label: string
  value: string
}

function Line({ label, value }: LineProps) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-body-sm">
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  )
}

interface UseCasePreviewProps {
  id: UseCaseId
}

/** A use case as the dashboard shows it. A picture: nothing in it can be clicked or is read aloud */
export function UseCasePreview({ id }: UseCasePreviewProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none my-6 flex h-60 items-center justify-center self-stretch text-foreground select-none motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover/use-case:-translate-y-1"
    >
      {PREVIEWS[id]}
    </div>
  )
}
