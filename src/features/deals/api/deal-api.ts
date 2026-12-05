import { http } from '@/shared/api'

import { dealFilterParams, type DealFilters } from '../model/deal-filters'
import type {
  AddDealInput,
  Deal,
  DealActivity,
  DealDetailsInput,
  DealSettings,
  DealSort,
  MoveDealInput,
  Stage,
} from '../model/deal'

export const dealApi = {
  // The stages in order, each with the count and value of the deals the filters take in (none: every deal)
  getPipeline: (filters: DealFilters) => http<Stage[]>('/pipeline', { params: dealFilterParams(filters) }),

  // A stage's deals in the order of the board, or every deal sorted (POSITION needs a stage; with no sort: a
  // stage's by position, all by newest), a page at a time; clientId: only that client's. 404 StageNotFoundError
  list: (params: {
    filters: DealFilters
    stageId?: string
    clientId?: string
    sort?: DealSort
    descending?: boolean
    limit: number
    offset: number
  }) =>
    http<Deal[]>('/deals', {
      params: {
        ...dealFilterParams(params.filters),
        stage_id: params.stageId,
        client_id: params.clientId,
        sort: params.sort,
        descending: params.descending,
        limit: params.limit,
        offset: params.offset,
      },
    }),

  // 201, at the bottom of the stage. 404 StageNotFoundError, DealClientNotFoundError, DealChatNotFoundError (the
  // chat isn't that client's), DealOwnerNotFoundError; 422 InvalidDealError
  add: (input: AddDealInput) => http<Deal>('/deals', { method: 'POST', body: input }),

  // The details replaced whole. 404 DealNotFoundError, DealOwnerNotFoundError; 422 InvalidDealError
  change: (dealId: string, input: DealDetailsInput) =>
    http<Deal>(`/deals/${dealId}`, { method: 'PUT', body: input }),

  // Winning, losing and reopening are moves. 404 DealNotFoundError, StageNotFoundError; 409 DealOrderChangedError
  // (read the board again); 422 InvalidDealPositionError, InvalidDealError (a reason for a deal not lost)
  move: (dealId: string, input: MoveDealInput) =>
    http<Deal>(`/deals/${dealId}/move`, { method: 'POST', body: input }),

  // 201. 422 InvalidDealActivityError (blank or too long)
  addNote: (dealId: string, text: string) =>
    http<DealActivity>(`/deals/${dealId}/notes`, { method: 'POST', body: { text } }),

  // How many open deals each of those clients has (at most 100; 422 InvalidDealFilterError); a client with none isn't in it
  countOpen: (clientIds: readonly string[]) =>
    http<Record<string, number>>('/deals/counts', { params: { client_ids: [...clientIds] } }),

  // Oldest first
  listActivities: (dealId: string) => http<DealActivity[]>(`/deals/${dealId}/activities`),

  // Every member reads them; changing them needs MANAGE_BUSINESS (403 MissingPermissionError)
  getSettings: () => http<DealSettings>('/crm/settings'),
  changeSettings: (settings: DealSettings) => http<DealSettings>('/crm/settings', { method: 'PUT', body: settings }),
}
