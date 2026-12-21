import { http } from '@/shared/api'

import type { AgentSettings } from '../model/agent-settings'
import type { AgentTool } from '../model/agent-tool'
import type { AgentUsage } from '../model/agent-usage'
import type { TestChatMessage, TestChatReply } from '../model/test-chat'

export const agentApi = {
  // When the agent answers and how it writes (the defaults, off, while never changed)
  getSettings: () => http<AgentSettings>('/agent/settings'),

  // Whole, like the answer. 403 MissingPermissionError (needs MANAGE_AGENT); 422 a text too long
  changeSettings: (settings: AgentSettings) => http<AgentSettings>('/agent/settings', { method: 'PUT', body: settings }),

  // The plan's agent messages used this period and Meta's free ones this month. Any member
  getUsage: () => http<AgentUsage>('/agent/usage'),

  // Every tool the agent may use, by name, with whether it's on
  listTools: () => http<AgentTool[]>('/agent/actions'),

  // 403 MissingPermissionError; 409 ActionNotSwitchableError (always on, or its module is off)
  switchTool: (name: string, enabled: boolean) =>
    http<AgentTool>(`/agent/actions/${name}`, { method: 'PUT', body: { enabled } }),

  // The agent's answer to the conversation so far, the last message the client's; nothing is saved or sent.
  // 403 MissingPermissionError; 503 LanguageModelError (try again)
  testChat: (messages: TestChatMessage[]) =>
    http<TestChatReply>('/agent/test-chat', { method: 'POST', body: { messages } }),
}
