import type { BusinessModule } from '@/features/tenants'

// Mirrors TenantActionOut (GET /agent/actions, PUT /agent/actions/{name})
export interface AgentTool {
  name: string
  description: string // for the language model, in English: TOOL_LABELS says it for people
  enabled: boolean
  is_always_on: boolean // every business has it: no switch
  is_built_in: boolean
  requires_confirmation: boolean // it writes: the client confirms first
  module: BusinessModule | null // the module that brings it: off, so is the tool; null: every business's
}

// How each built-in tool reads on the page, in the order shown: what it looks up, then appointments, orders,
// clients and the team. A tool missing here (one added later) shows its name, last
const TOOL_LABELS: Record<string, string> = {
  search_catalog: 'Look up products, services and prices',
  get_opening_hours: 'Say when the business is open',
  get_availability: 'Offer free times',
  book_appointment: 'Book appointments',
  reschedule_appointment: 'Move appointments',
  cancel_appointment: 'Cancel appointments',
  confirm_attendance: 'Record that the client is coming',
  list_my_appointments: 'Tell clients their appointments',
  draft_order: 'Take orders',
  place_order: 'Place orders the client confirmed',
  change_order: 'Change orders',
  cancel_order: 'Cancel orders',
  list_my_orders: 'Tell clients their orders',
  save_client_details: 'Save the client’s name',
  create_lead: 'Open leads for your team',
  update_lead: 'Keep leads up to date',
  move_lead: 'Move leads along the pipeline',
  hand_off_to_human: 'Hand the chat to your team',
  send_reply_button: 'Put a button under a reply',
}

export function toolLabel(name: string) {
  return TOOL_LABELS[name] ?? name
}

const ORDER = Object.keys(TOOL_LABELS)

// The tools the business may have (those of its modules that are on, and every business's), in the page's order
export function offeredTools(tools: AgentTool[], modules: BusinessModule[]) {
  const rank = (tool: AgentTool) => {
    const index = ORDER.indexOf(tool.name)
    return index < 0 ? ORDER.length : index
  }
  return tools
    .filter((tool) => tool.module === null || modules.includes(tool.module))
    .toSorted((a, b) => rank(a) - rank(b))
}
