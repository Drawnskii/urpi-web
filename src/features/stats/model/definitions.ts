import { t } from '@/shared/i18n'

// What each card counts, once: the backend's docstrings (app/stats.py, each module's stats and
// usage/domain/value_objects.py) say the same
export const DEFINITIONS = {
  conversations: t('Chats where a client wrote at least once in these days.'),
  newClients: t('Clients who wrote to you for the first time in these days. Those you add by hand are not counted.'),
  answeredByAgent:
    t('Of the conversations, the share the agent replied to without a person on your team stepping in. These are not a reply: internal notes, failed sends, Urpi’s template messages and the agent’s fixed message when it hands the chat to you.'),
  firstResponse:
    t('The middle value, over the conversations, of the time from the client’s first message in these days to the first reply, from the agent or from your team (what is not a reply for “Answered by Urpi” is not one here either).'),
  leads:
    t('Deals opened in these days. Won and lost count the deals that went into their final stage in these days. The rate is won out of those closed.'),
  orders:
    t('Orders the client placed in these days, in any status. The amount adds up the totals of the ones you accepted, including those on their way or done; one with a price still to be confirmed adds nothing.'),
  appointments:
    t('Appointments scheduled for these days, whenever they were booked. Cancelled ones are apart. The no-show rate is out of those that were due: done or missed.'),
  classes: t('Enrollments made in these days, cancelled ones left out. The amount adds up the confirmed ones.'),
  messagesUsed: t('Messages the agent sent in these days, whatever the chat. Your team’s replies do not count.'),
  aiCost:
    t('What the AI behind Urpi cost in these days, for anything: replying, reading messages and your files, searches, voice notes, receipts and your test chat.'),
  repliesWritten:
    t('Client messages, or a burst of them, that Urpi wrote a reply for. One the client overtook before it was sent counts too: it was paid for.'),
  costPerReply:
    t('The average of everything one of those replies took: reading the message, searching what you told Urpi and writing.'),
} as const
