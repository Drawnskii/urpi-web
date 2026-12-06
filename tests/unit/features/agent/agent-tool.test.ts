import { describe, expect, it } from 'vitest'

import { offeredTools, toolLabel, type AgentTool } from '@/features/agent/model/agent-tool'

const tool = (name: string, module: AgentTool['module'] = null): AgentTool => ({
  name,
  description: `${name} tool`,
  enabled: true,
  is_always_on: false,
  is_built_in: true,
  requires_confirmation: false,
  module,
})

describe('the tools a business is shown', () => {
  it('leaves out those of a module that is off, and keeps every business’s', () => {
    const tools = [tool('book_appointment', 'APPOINTMENTS'), tool('draft_order', 'ORDERS'), tool('search_catalog')]

    expect(offeredTools(tools, ['ORDERS']).map((each) => each.name)).toEqual(['search_catalog', 'draft_order'])
  })

  it('goes from looking things up to the team, with one it doesn’t know last', () => {
    const tools = [tool('hand_off_to_human'), tool('a_new_tool'), tool('cancel_appointment'), tool('search_catalog')]

    expect(offeredTools(tools, []).map((each) => each.name)).toEqual([
      'search_catalog',
      'cancel_appointment',
      'hand_off_to_human',
      'a_new_tool',
    ])
  })

  it('says each in words, and one it doesn’t know by its name', () => {
    expect([toolLabel('get_availability'), toolLabel('a_new_tool')]).toEqual(['Offer free times', 'a_new_tool'])
  })
})
