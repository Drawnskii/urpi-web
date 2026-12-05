import type { DealActivity, DealSource } from './deal'

export const ASSISTANT_NAME = 'Assistant'
export const AUTOMATIC_NAME = 'Automatically'

// A line of the timeline in words. stageName: the stage the line went into
export function describeActivity(line: DealActivity, stageName: string) {
  switch (line.kind) {
    case 'CREATED':
      return `Added to ${stageName}`
    case 'MOVED':
      return `Moved to ${stageName}`
    case 'WON_BY_SALE':
      return `Won: ${line.text ?? 'a sale'}`
    case 'NOTE':
      return line.text
  }
}

// What a line says under its words: a sale's text is already in them, a move's is why it was lost, and a created
// line's is the assistant's summary
export function activityDetail(line: DealActivity) {
  if (line.kind === 'MOVED') return line.text ? `Why: ${line.text}` : null
  if (line.kind === 'CREATED') return line.text
  return null
}

// Who did it, when it isn't a member: the assistant opened its deal, and a sale wins by itself. null: a member (or one
// who left), whom the members' list names
export function activityActor(line: DealActivity, source: DealSource) {
  if (line.kind === 'WON_BY_SALE') return AUTOMATIC_NAME
  if (line.kind === 'CREATED' && source === 'AGENT') return ASSISTANT_NAME
  return null
}

// Under a deal's title: where it came from; null for one a member added on the board
export function dealSourceLabel(source: DealSource) {
  if (source === 'AGENT') return 'Opened by the assistant from a chat'
  if (source === 'CHAT') return 'Opened from a chat'
  return null
}
