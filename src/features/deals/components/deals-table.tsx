import {
  createColumnHelper,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type SortingState,
  type Updater,
} from '@tanstack/react-table'
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from 'lucide-react'
import { useMemo } from 'react'

import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { t } from '@/shared/i18n'
import { formatShortDate } from '@/shared/lib'

import { useMembers } from '../hooks/use-members'
import { dealClientLabel, dealValueLabel, type Deal, type DealSort, type Stage } from '../model/deal'
import { TABLE_PAGE_SIZE, type DealsSearch } from '../model/deal-filters'

const features = tableFeatures({ rowSortingFeature })
const helper = createColumnHelper<typeof features, Deal>()

// The columns a member can sort by, and what the backend sorts by for each
const COLUMN_SORTS: Record<string, DealSort> = { title: 'TITLE', value: 'VALUE', close: 'CLOSE_DATE', created: 'CREATED' }
const sortColumnOf = (sort: DealSort | undefined) => Object.keys(COLUMN_SORTS).find((id) => COLUMN_SORTS[id] === sort)

const day = (date: string) => formatShortDate(`${date}T00:00:00`) // a date with no time is the viewer's own day

function dealColumns(stages: Stage[], onOpen: (deal: Deal) => void, ownerName: (memberId: string | null) => string | null) {
  return helper.columns([
    helper.accessor('title', {
      id: 'title',
      header: t('Deal'),
      cell: ({ row }) => (
        <button
          type="button"
          onClick={() => onOpen(row.original)}
          className="rounded-sm text-left font-medium underline-offset-2 outline-hidden hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {row.original.title}
        </button>
      ),
    }),
    helper.display({
      id: 'client',
      header: t('Client'),
      enableSorting: false,
      cell: ({ row }) => dealClientLabel(row.original),
    }),
    helper.display({
      id: 'stage',
      header: t('Stage'),
      enableSorting: false,
      cell: ({ row }) => (
        <Badge variant={row.original.status === 'LOST' ? 'outline' : 'secondary'}>
          {stages.find((stage) => stage.id === row.original.stage_id)?.name}
        </Badge>
      ),
    }),
    helper.accessor('value', { id: 'value', header: t('Value'), cell: ({ row }) => dealValueLabel(row.original) ?? '' }),
    helper.display({
      id: 'owner',
      header: t('Owner'),
      enableSorting: false,
      cell: ({ row }) => ownerName(row.original.owner_member_id) ?? '',
    }),
    helper.accessor('expected_close_date', {
      id: 'close',
      header: t('Closes'),
      cell: ({ row }) => (row.original.expected_close_date ? day(row.original.expected_close_date) : ''),
    }),
    helper.accessor('created_at', {
      id: 'created',
      header: t('Added'),
      cell: ({ row }) => formatShortDate(row.original.created_at),
    }),
  ])
}

interface DealsTableProps {
  deals: Deal[]
  stages: Stage[]
  total: number // every deal the filters take in, for the pages
  search: DealsSearch
  onSearchChange: (next: Partial<DealsSearch>) => void
  onOpen: (deal: Deal) => void
  isFetching: boolean
}

// Every deal in a table, sorted and paged by the backend, for when there are too many for the board
export function DealsTable({ deals, stages, total, search, onSearchChange, onOpen, isFetching }: DealsTableProps) {
  const { shortName } = useMembers()
  const sorting: SortingState = useMemo(() => {
    const id = sortColumnOf(search.sort)
    return id ? [{ id, desc: Boolean(search.desc) }] : []
  }, [search.sort, search.desc])
  const columns = useMemo(() => dealColumns(stages, onOpen, shortName), [stages, onOpen, shortName])

  const table = useTable({
    features,
    columns,
    data: deals,
    manualSorting: true, // the backend sorts: the table only shows how
    state: { sorting },
    onSortingChange: (updater: Updater<SortingState>) => {
      const [first] = typeof updater === 'function' ? updater(sorting) : updater
      onSearchChange({ sort: first ? COLUMN_SORTS[first.id] : undefined, desc: first?.desc || undefined, page: 1 })
    },
  })

  const firstShown = (search.page - 1) * TABLE_PAGE_SIZE + 1
  const lastShown = firstShown + deals.length - 1

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-lg border" aria-busy={isFetching}>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => {
                  const direction = header.column.getIsSorted()
                  return (
                    <TableHead
                      key={header.id}
                      aria-sort={direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : undefined}
                    >
                      {header.column.getCanSort() ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="-ml-2"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          <table.FlexRender header={header} />
                          {direction === 'asc' ? (
                            <ArrowUpIcon aria-hidden="true" />
                          ) : direction === 'desc' ? (
                            <ArrowDownIcon aria-hidden="true" />
                          ) : (
                            <ArrowUpDownIcon aria-hidden="true" className="opacity-40" />
                          )}
                        </Button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id}>
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {deals.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length} className="py-8 text-center text-muted-foreground">
                  {t('No deals match.')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between gap-3 text-body-sm text-muted-foreground">
        <p aria-live="polite">{deals.length > 0 ? t('{first}–{last} of {total}', { first: firstShown, last: lastShown, total }) : t('0 of {total}', { total })}</p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={search.page <= 1}
            onClick={() => onSearchChange({ page: search.page - 1 })}
          >
            {t('Previous')}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={lastShown >= total}
            onClick={() => onSearchChange({ page: search.page + 1 })}
          >
            {t('Next')}
          </Button>
        </div>
      </div>
    </div>
  )
}
