// What the Clients page keeps in its address: shareable, and back and forward work
export interface ClientFilters {
  q?: string // part of a name or number
  tag?: string
}

export interface ClientsSearch extends ClientFilters {
  page: number // from 1
}

export const CLIENTS_PAGE_SIZE = 25

// The router reads a value that looks like JSON as JSON: ?q=593 arrives as the number 593
function text(value: unknown, maxLength: number) {
  const found = typeof value === 'string' || typeof value === 'number' ? String(value).trim() : ''
  return found.slice(0, maxLength) || undefined
}

// The route's validateSearch: a malformed value becomes the default, not an error
export function parseClientsSearch(search: Record<string, unknown>): ClientsSearch {
  return {
    q: text(search.q, 100),
    tag: text(search.tag, 30),
    page: Math.max(1, Math.floor(Number(search.page)) || 1),
  }
}
