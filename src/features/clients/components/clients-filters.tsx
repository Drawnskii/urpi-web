import { useQuery } from '@tanstack/react-query'
import { SearchIcon, XIcon } from 'lucide-react'

import { DebouncedInput } from '@/shared/components/debounced-input'
import { Button } from '@/shared/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'

import { clientQueries } from '../api/client-queries'
import type { ClientFilters } from '../model/client-filters'

interface ClientsFiltersProps {
  filters: ClientFilters
  onChange: (filters: ClientFilters) => void
}

const ANY_TAG = 'any-tag'

// Narrow the clients by a part of a name or number, and by a tag; both in the address
export function ClientsFilters({ filters, onChange }: ClientsFiltersProps) {
  const { data: tags = [] } = useQuery(clientQueries.tags())

  return (
    <search aria-label="Filter the clients" className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-48 flex-1 md:max-w-72">
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground"
        />
        <DebouncedInput
          type="search"
          aria-label="Search clients by name or number"
          placeholder="Search by name or number"
          className="pl-8"
          value={filters.q ?? ''}
          onCommit={(q) => onChange({ ...filters, q: q.trim() || undefined })}
        />
      </div>
      {tags.length > 0 && (
        <Select
          value={filters.tag ?? ANY_TAG}
          onValueChange={(tag) => onChange({ ...filters, tag: tag === ANY_TAG ? undefined : tag })}
        >
          <SelectTrigger aria-label="Tag" className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY_TAG}>Any tag</SelectItem>
            {tags.map((tag) => (
              <SelectItem key={tag} value={tag}>
                {tag}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {(filters.q || filters.tag) && (
        <Button type="button" variant="ghost" size="sm" onClick={() => onChange({})}>
          <XIcon aria-hidden="true" />
          Clear filters
        </Button>
      )}
    </search>
  )
}
