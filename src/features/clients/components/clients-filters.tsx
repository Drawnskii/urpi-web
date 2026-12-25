import { useQuery } from '@tanstack/react-query'
import { XIcon } from 'lucide-react'

import { SearchInput } from '@/shared/components/search-input'
import { Button } from '@/shared/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { t } from '@/shared/i18n'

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
    <search aria-label={t('Filter the clients')} className="flex flex-wrap items-center gap-2">
      <SearchInput
        aria-label={t('Search clients by name or number')}
        placeholder={t('Search by name or number')}
        value={filters.q ?? ''}
        onCommit={(q) => onChange({ ...filters, q: q.trim() || undefined })}
      />
      {tags.length > 0 && (
        <Select
          value={filters.tag ?? ANY_TAG}
          onValueChange={(tag) => onChange({ ...filters, tag: tag === ANY_TAG ? undefined : tag })}
        >
          <SelectTrigger aria-label={t('Tag')} className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY_TAG}>{t('Any tag')}</SelectItem>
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
          {t('Clear filters')}
        </Button>
      )}
    </search>
  )
}
