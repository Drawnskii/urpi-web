import { useQuery } from '@tanstack/react-query'
import { SlidersHorizontalIcon, XIcon } from 'lucide-react'

import { ClientPicker, clientQueries } from '@/features/clients'
import { DateRangePicker } from '@/shared/components/date-picker'
import { FilterField } from '@/shared/components/filter-field'
import { SearchInput } from '@/shared/components/search-input'
import { Button } from '@/shared/components/ui/button'
import { Label } from '@/shared/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { normalizeAmount } from '@/shared/lib'

import { ORDER_PAYMENT_LABELS, ORDER_STATUS_LABELS, type OrderPaymentStatus, type OrderStatus } from '../model/booking'
import { hasFilters, type OrderFilters } from '../model/order-filters'

interface OrdersFiltersProps {
  filters: OrderFilters
  onChange: (filters: OrderFilters) => void
}

const ANY_STATUS = 'any-status'
const ANY_PAYMENT = 'any-payment'

// The ways to narrow the orders, in the address: a search, a status, a payment status, a client, a range of totals and
// the days they are due
export function OrdersFilters({ filters, onChange }: OrdersFiltersProps) {
  // The address holds the client's id: the picker shows their name once it's read
  const { data: client } = useQuery({ ...clientQueries.detail(filters.client ?? ''), enabled: Boolean(filters.client) })
  const moreCount = [filters.min, filters.max, filters.from, filters.to].filter(Boolean).length

  function set(next: Partial<OrderFilters>) {
    onChange({ ...filters, ...next })
  }

  return (
    <search aria-label="Filter the orders" className="flex flex-wrap items-center gap-2">
      <SearchInput
        aria-label="Search orders by number or product"
        placeholder="Search orders"
        value={filters.q ?? ''}
        onCommit={(q) => set({ q: q.trim() || undefined })}
      />
      <Select
        value={filters.status ?? ANY_STATUS}
        onValueChange={(status) => set({ status: status === ANY_STATUS ? undefined : (status as OrderStatus) })}
      >
        <SelectTrigger aria-label="Status" className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY_STATUS}>Any status</SelectItem>
          {Object.entries(ORDER_STATUS_LABELS).map(([status, label]) => (
            <SelectItem key={status} value={status}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={filters.payment ?? ANY_PAYMENT}
        onValueChange={(payment) => set({ payment: payment === ANY_PAYMENT ? undefined : (payment as OrderPaymentStatus) })}
      >
        <SelectTrigger aria-label="Payment" className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY_PAYMENT}>Any payment</SelectItem>
          {Object.entries(ORDER_PAYMENT_LABELS).map(([payment, label]) => (
            <SelectItem key={payment} value={payment}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="flex items-center gap-1">
        <div className="w-48">
          <ClientPicker
            id="orders-client"
            placeholder="Any client"
            value={filters.client ? (client ?? null) : null}
            onChange={(picked) => set({ client: picked.id })}
          />
        </div>
        {filters.client && (
          <Button type="button" variant="ghost" size="icon" aria-label="Any client" onClick={() => set({ client: undefined })}>
            <XIcon aria-hidden="true" />
          </Button>
        )}
      </div>
      <Popover>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline">
            <SlidersHorizontalIcon aria-hidden="true" />
            Total and due date
            {moreCount > 0 && (
              <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{moreCount}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="grid w-80 grid-cols-2 gap-3">
          <FilterField
            id="orders-min"
            label="Minimum total"
            inputMode="decimal"
            placeholder="0"
            value={filters.min}
            onCommit={(min) => set({ min: normalizeAmount(min) || undefined })}
          />
          <FilterField
            id="orders-max"
            label="Maximum total"
            inputMode="decimal"
            value={filters.max}
            onCommit={(max) => set({ max: normalizeAmount(max) || undefined })}
          />
          <div className="col-span-2 flex flex-col gap-1.5">
            <Label htmlFor="orders-due">Due between</Label>
            <DateRangePicker
              id="orders-due"
              value={{ from: filters.from, to: filters.to }}
              onChange={({ from, to }) => set({ from, to })}
            />
          </div>
          <p className="col-span-2 text-body-sm text-muted-foreground">
            A total range leaves out the orders whose price is still to be confirmed.
          </p>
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
