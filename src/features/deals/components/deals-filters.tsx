import { useQuery } from '@tanstack/react-query'
import { SearchIcon, SlidersHorizontalIcon, XIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

import { clientQueries } from '@/features/clients'
import { DebouncedInput } from '@/shared/components/debounced-input'
import { Button } from '@/shared/components/ui/button'
import { Label } from '@/shared/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'

import { useMembers } from '../hooks/use-members'
import { normalizeAmount } from '../model/deal-form'
import { hasFilters, type DealFilters } from '../model/deal-filters'

interface DealsFiltersProps {
  filters: DealFilters
  onChange: (filters: DealFilters) => void
}

const ANYONE = 'anyone'
const ANY_TAG = 'any-tag'

interface FilterFieldProps extends Pick<ComponentProps<typeof DebouncedInput>, 'type' | 'inputMode' | 'placeholder'> {
  id: string
  label: string
  value: string | undefined
  onCommit: (value: string) => void
}

function FilterField({ id, label, value, onCommit, ...props }: FilterFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <DebouncedInput id={id} value={value ?? ''} onCommit={onCommit} {...props} />
    </div>
  )
}

// The ways to narrow the pipeline, in the address: owner, a tag of the client, a search, a value range and a close
// date range. The columns' counts and totals follow them
export function DealsFilters({ filters, onChange }: DealsFiltersProps) {
  const { members, fullName } = useMembers()
  const { data: tags = [] } = useQuery(clientQueries.tags())
  const moreCount = [filters.min, filters.max, filters.from, filters.to].filter(Boolean).length

  function set(next: Partial<DealFilters>) {
    onChange({ ...filters, ...next })
  }

  return (
    <search aria-label="Filter the deals" className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-48 flex-1 md:max-w-72">
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground"
        />
        <DebouncedInput
          type="search"
          aria-label="Search deals by title, client or number"
          placeholder="Search deals or clients"
          className="pl-8"
          value={filters.q ?? ''}
          onCommit={(q) => set({ q: q.trim() || undefined })}
        />
      </div>
      <Select
        value={filters.owner ?? ANYONE}
        onValueChange={(owner) => set({ owner: owner === ANYONE ? undefined : owner })}
      >
        <SelectTrigger aria-label="Owner" className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANYONE}>Any owner</SelectItem>
          {members.map((member) => (
            <SelectItem key={member.member_id} value={member.member_id}>
              {fullName(member.member_id)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {tags.length > 0 && (
        <Select value={filters.tag ?? ANY_TAG} onValueChange={(tag) => set({ tag: tag === ANY_TAG ? undefined : tag })}>
          <SelectTrigger aria-label="Client tag" className="w-36">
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
      <Popover>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline">
            <SlidersHorizontalIcon aria-hidden="true" />
            Value and date
            {moreCount > 0 && (
              <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{moreCount}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="grid w-80 grid-cols-2 gap-3">
          <FilterField
            id="deals-min"
            label="Value from"
            inputMode="decimal"
            placeholder="0"
            value={filters.min}
            onCommit={(min) => set({ min: normalizeAmount(min) || undefined })}
          />
          <FilterField
            id="deals-max"
            label="Value to"
            inputMode="decimal"
            value={filters.max}
            onCommit={(max) => set({ max: normalizeAmount(max) || undefined })}
          />
          <FilterField
            id="deals-from"
            label="Closes from"
            type="date"
            value={filters.from}
            onCommit={(from) => set({ from: from || undefined })}
          />
          <FilterField
            id="deals-to"
            label="Closes to"
            type="date"
            value={filters.to}
            onCommit={(to) => set({ to: to || undefined })}
          />
        </PopoverContent>
      </Popover>
      {hasFilters(filters) && (
        <Button type="button" variant="ghost" onClick={() => onChange({})}>
          <XIcon aria-hidden="true" />
          Clear filters
        </Button>
      )}
    </search>
  )
}
