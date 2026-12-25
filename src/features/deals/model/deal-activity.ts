import { t } from '@/shared/i18n'
import { formatShortDate } from '@/shared/lib'

import type { DealActivity, DealSource } from './deal'

export const ASSISTANT_NAME = t('Assistant')
export const AUTOMATIC_NAME = t('Automatically')
export const FORMER_MEMBER = t('A former member')

const NO_STAGE = t('a stage')
const FIELD_LABELS: Record<string, string> = {
  title: t('Title'),
  value: t('Value'),
  owner_member_id: t('Owner'),
  expected_close_date: t('Closes'),
}

// A line of the timeline in words: a move reads "Contacted → Quote sent". stageName: the stage the line went into;
// fromStageName: the one a move or a win left. A stage that's gone reads "a stage"
export function describeActivity(line: DealActivity, stageName = NO_STAGE, fromStageName = NO_STAGE) {
  switch (line.kind) {
    case 'CREATED':
      return t('Added to {stageName}', { stageName })
    case 'MOVED':
    case 'WON_BY_SALE':
      return `${fromStageName} → ${stageName}`
    case 'EDITED':
      return t('Edited')
    case 'NOTE':
      return line.text
  }
}

// What an edit changed, a field to a line: "Value: none → 60.00 USD". ownerName: a member's name by id
export function changeLines(line: DealActivity, ownerName: (memberId: string) => string) {
  return Object.entries(line.changes ?? {}).map(([field, [before, after]]) => {
    const show = (text: string | null) => {
      if (text === null) return 'none'
      if (field === 'owner_member_id') return ownerName(text)
      if (field === 'expected_close_date') return formatShortDate(`${text}T00:00:00`) // a date has no time: the viewer's day
      return text
    }
    return `${FIELD_LABELS[field] ?? field}: ${show(before)} → ${show(after)}`
  })
}

// What a line says under its words: a member's lost reason, the assistant's summary or how its request changed, and the
// sale that won it
export function activityDetail(line: DealActivity) {
  if (line.kind === 'MOVED') return line.text ? t('Why: {text}', { text: line.text }) : null
  if (line.kind === 'NOTE') return null
  return line.text
}

// Who did it, when it isn't a member: the assistant, or a rule (a sale wins by itself). null: a member, whom the members'
// list names, or "A former member" when they've left
export function activityActor(line: DealActivity) {
  if (line.actor === 'AGENT') return ASSISTANT_NAME
  if (line.actor === 'AUTOMATIC') return AUTOMATIC_NAME
  return null
}

// Under a deal's title: where it came from; null for one a member added on the board
export function dealSourceLabel(source: DealSource) {
  if (source === 'AGENT') return t('Opened by the assistant from a chat')
  if (source === 'CHAT') return t('Opened from a chat')
  return null
}
