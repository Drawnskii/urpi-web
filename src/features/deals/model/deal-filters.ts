import type { DealSort } from './deal'

// What the Deals page keeps in its address: shareable, and back and forward work. Short names in the URL, the
// backend's in the request (dealFilterParams)
export type DealsView = 'board' | 'table'

export interface DealFilters {
  owner?: string // a member's id
  q?: string // part of a title, or of the client's name or number
  tag?: string // a tag of the client
  min?: string // value from, a decimal
  max?: string // value to
  from?: string // expected close date from, YYYY-MM-DD, included
  to?: string // expected close date to, included
}

export interface DealsSearch extends DealFilters {
  view: DealsView
  sort?: DealSort // the table's; the board is always by position
  desc?: boolean
  page: number // the table's, from 1
}

export const TABLE_PAGE_SIZE = 25

const SORTS: readonly DealSort[] = ['CREATED', 'VALUE', 'CLOSE_DATE', 'TITLE']
const DECIMAL = /^\d{1,10}(\.\d{1,2})?$/
const DAY = /^\d{4}-\d{2}-\d{2}$/

// The router reads a value that looks like JSON as JSON: ?q=123 arrives as the number 123
function asText(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : ''
}

function text(value: unknown, maxLength: number) {
  return asText(value).slice(0, maxLength) || undefined
}

function matching(value: unknown, pattern: RegExp) {
  const found = asText(value)
  return pattern.test(found) ? found : undefined
}

// The route's validateSearch: a malformed value becomes the default, not an error
export function parseDealsSearch(search: Record<string, unknown>): DealsSearch {
  const sort = SORTS.find((candidate) => candidate === search.sort)
  return {
    view: search.view === 'table' ? 'table' : 'board',
    owner: text(search.owner, 36),
    q: text(search.q, 100),
    tag: text(search.tag, 30),
    min: matching(search.min, DECIMAL),
    max: matching(search.max, DECIMAL),
    from: matching(search.from, DAY),
    to: matching(search.to, DAY),
    sort,
    desc: sort && search.desc === true ? true : undefined,
    page: Math.max(1, Math.floor(Number(search.page)) || 1),
  }
}

// The filters of a search, nothing else: what the pipeline and the cards are asked for
export function filtersOf(search: DealFilters): DealFilters {
  const { owner, q, tag, min, max, from, to } = search
  return { owner, q, tag, min, max, from, to }
}

export function hasFilters(filters: DealFilters) {
  return Object.values(filtersOf(filters)).some((value) => value !== undefined)
}

// The same filters as the backend's query parameters
export function dealFilterParams(filters: DealFilters) {
  return {
    owner_member_id: filters.owner,
    search: filters.q,
    tag: filters.tag,
    min_value: filters.min,
    max_value: filters.max,
    close_from: filters.from,
    close_to: filters.to,
  }
}
