// Mirrors AgentSettingsOut / AgentSettingsIn (GET and PUT /agent/settings): the whole settings, always

export type AgentMode = 'OFF' | 'ALWAYS' | 'OUTSIDE_HOURS'
export type AgentTone = 'FRIENDLY' | 'FORMAL'
export type AgentLanguage = 'SPANISH' | 'ENGLISH' | 'PORTUGUESE'

export interface AgentSettings {
  mode: AgentMode // OFF: the team answers every chat
  name: string | null // what it calls itself; null: the business's assistant
  tone: AgentTone
  language: AgentLanguage // the one it starts in; it follows each client's
  greeting: string | null // what its first reply of a conversation says, in its own words
  handoff_rules: string | null // when else it hands the chat to a person
}

// Limits copied from the backend (AgentSettingsIn), for client-side checks
export const AGENT_TEXT_LIMITS = { name: 40, greeting: 300, handoff_rules: 500 } as const

// In the order they're offered
export const AGENT_MODES: Record<AgentMode, { label: string; hint: string }> = {
  OFF: { label: 'Off', hint: 'Your team answers every chat.' },
  ALWAYS: { label: 'Always', hint: 'Urpi answers every chat until someone on your team takes it.' },
  OUTSIDE_HOURS: {
    label: 'Outside opening hours',
    hint: 'Urpi answers while the business is closed, holidays included; your team, while it’s open.',
  },
}

export const AGENT_TONE_LABELS: Record<AgentTone, string> = { FRIENDLY: 'Friendly (tú)', FORMAL: 'Formal (usted)' }

export const AGENT_LANGUAGE_LABELS: Record<AgentLanguage, string> = {
  SPANISH: 'Spanish',
  ENGLISH: 'English',
  PORTUGUESE: 'Portuguese',
}
