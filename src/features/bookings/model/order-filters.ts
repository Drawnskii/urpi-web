import { ORDER_PAYMENT_LABELS, type OrderPaymentStatus, type OrderSort, type OrderStatus } from './booking'

// What the Orders page keeps in its address: shareable, and back and forward work. Short names in the URL, the
// backend's in the request (orderFilterParams)
export interface OrderFilters {
  status?: OrderStatus
  payment?: OrderPaymentStatus
  q?: string // part of the order number or of a product's name
  client?: string // a client's id
  from?: string // due from this day, YYYY-MM-DD, included
  to?: string // due until this day, included
  min?: string // total from, a decimal
  max?: string // total to
}

export interface OrdersSearch extends OrderFilters {
  sort?: OrderSort // none: soonest due first
  desc?: boolean
  page: number // from 1
}

export const ORDERS_PAGE_SIZE = 25

const STATUSES: readonly OrderStatus[] = ['PLACED', 'ACCEPTED', 'IN_PROGRESS', 'READY', 'COMPLETED', 'CANCELLED', 'REJECTED']
const PAYMENTS = Object.keys(ORDER_PAYMENT_LABELS) as OrderPaymentStatus[]
const SORTS: readonly OrderSort[] = ['DUE', 'CREATED', 'TOTAL', 'NUMBER']
const DECIMAL = /^\d{1,10}(\.\d{1,2})?$/
const DAY = /^\d{4}-\d{2}-\d{2}$/
const ID = /^[0-9a-f-]{36}$/i

// The router reads a value that looks like JSON as JSON: ?q=123 arrives as the number 123
function asText(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : ''
}

function matching(value: unknown, pattern: RegExp) {
  const found = asText(value)
  return pattern.test(found) ? found : undefined
}

// The route's validateSearch: a malformed value becomes the default, not an error
export function parseOrdersSearch(search: Record<string, unknown>): OrdersSearch {
  const sort = SORTS.find((candidate) => candidate === search.sort)
  return {
    status: STATUSES.find((candidate) => candidate === search.status),
    payment: PAYMENTS.find((candidate) => candidate === search.payment),
    q: asText(search.q).slice(0, 100) || undefined,
    client: matching(search.client, ID),
    from: matching(search.from, DAY),
    to: matching(search.to, DAY),
    min: matching(search.min, DECIMAL),
    max: matching(search.max, DECIMAL),
    sort,
    desc: sort && search.desc === true ? true : undefined,
    page: Math.max(1, Math.floor(Number(search.page)) || 1),
  }
}

// The filters of a search, nothing else
export function filtersOf(search: OrderFilters): OrderFilters {
  const { status, payment, q, client, from, to, min, max } = search
  return { status, payment, q, client, from, to, min, max }
}

export function hasFilters(filters: OrderFilters) {
  return Object.values(filtersOf(filters)).some((value) => value !== undefined)
}

// The same filters as the backend's query parameters
export function orderFilterParams(filters: OrderFilters) {
  return {
    status: filters.status,
    payment_status: filters.payment,
    search: filters.q,
    client_id: filters.client,
    due_from: filters.from,
    due_to: filters.to,
    min_total: filters.min,
    max_total: filters.max,
  }
}
