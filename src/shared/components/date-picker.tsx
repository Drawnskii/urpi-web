import { CalendarIcon, XIcon } from 'lucide-react'
import { useRef, useState, type ComponentProps, type ReactNode } from 'react'
import type { DateRange } from 'react-day-picker'
import { es } from 'react-day-picker/locale/es'

import { Button } from '@/shared/components/ui/button'
import { Calendar } from '@/shared/components/ui/calendar'
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover'
import { currentLanguage, perLocale, t } from '@/shared/i18n'
import { toLocalDay } from '@/shared/lib'

type FieldProps = Pick<ComponentProps<typeof Button>, 'id' | 'aria-label' | 'aria-describedby'>

const dayFormat = perLocale((locale) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }))
const shortDayFormat = perLocale((locale) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }))
// The calendar's month and day names
const calendarLocale = currentLanguage() === 'es' ? es : undefined

// "2026-12-05" as that day at the viewer's midnight (new Date("2026-12-05") would be UTC's, a day behind in the Americas)
function parseDay(day: string) {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year, month - 1, date)
}

function formatDay(date: Date) {
  return toLocalDay(date.toISOString())
}

interface DayPopoverProps extends FieldProps {
  text: string | undefined // what the field says; none shows the placeholder
  placeholder: string
  onClear?: () => void // when there is something to clear
  children: (close: () => void) => ReactNode // the calendar
}

// The field every day picker shares: a button with the calendar icon at the right, an optional X, and the calendar in
// a popover as wide as the field (the X included) but never narrower than a calendar needs: in a narrow popover of
// filters it would overflow
function DayPopover({ text, placeholder, onClear, children, ...props }: DayPopoverProps) {
  const [open, setOpen] = useState(false)
  const field = useRef<HTMLDivElement>(null)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div ref={field} className="flex items-center gap-1">
          <PopoverTrigger asChild>
            <Button type="button" variant="outline" className="flex-1 justify-between font-normal" {...props}>
              {text ?? <span className="text-muted-foreground">{placeholder}</span>}
              <CalendarIcon aria-hidden="true" className="text-muted-foreground" />
            </Button>
          </PopoverTrigger>
          {onClear && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t('Clear')}
              className="active:not-aria-[haspopup]:translate-y-0" // no press nudge (the button's own 1px)
              onClick={onClear}
            >
              <XIcon aria-hidden="true" className="size-4" />
            </Button>
          )}
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-56 p-0"
        // the field is part of the picker: clearing from it must not close the calendar
        onInteractOutside={(event) => {
          if (field.current?.contains(event.target as Node)) event.preventDefault()
        }}
      >
        {children(() => setOpen(false))}
      </PopoverContent>
    </Popover>
  )
}

interface DatePickerProps extends FieldProps {
  value: string // "2026-12-05", or "" for none
  onChange: (day: string) => void // "" when cleared
  min?: string // the first day that can be picked
  max?: string // and the last
  placeholder?: string
  clearable?: boolean
}

// A day picked from a calendar in a popover, read and written as "YYYY-MM-DD" like the date input it stands for
export function DatePicker({ value, onChange, min, max, placeholder = t('Pick a day'), clearable, ...props }: DatePickerProps) {
  const selected = value ? parseDay(value) : undefined

  return (
    <DayPopover
      text={selected && dayFormat().format(selected)}
      placeholder={placeholder}
      onClear={clearable && value ? () => onChange('') : undefined}
      {...props}
    >
      {(close) => (
        <Calendar
          className="w-full"
          mode="single"
          locale={calendarLocale}
          weekStartsOn={1}
          selected={selected}
          defaultMonth={selected}
          disabled={[...(min ? [{ before: parseDay(min) }] : []), ...(max ? [{ after: parseDay(max) }] : [])]}
          onSelect={(date) => {
            if (!date) return
            onChange(formatDay(date))
            close()
          }}
        />
      )}
    </DayPopover>
  )
}

// Both ends are "YYYY-MM-DD", and either may be missing: a range open at one end is a valid one
interface DayRange {
  from?: string
  to?: string
}

interface DateRangePickerProps extends FieldProps {
  value: DayRange
  onChange: (range: DayRange) => void // {} when cleared
  placeholder?: string
}

function rangeText({ from, to }: DayRange) {
  if (from && to) return `${shortDayFormat().format(parseDay(from))} – ${shortDayFormat().format(parseDay(to))}`
  if (from) return t('From {day}', { day: shortDayFormat().format(parseDay(from)) })
  if (to) return t('Until {day}', { day: shortDayFormat().format(parseDay(to)) })
  return undefined
}

// Two days picked from one calendar: the first click is the start (a range open at its end is already set), the second
// the end. The popover stays open to adjust it (outside click or Esc closes it) and, with something picked,
// an X beside the field clears it. Used where two day fields would say "from" and "to", like a filter's range
export function DateRangePicker({ value, onChange, placeholder = t('Pick the days'), ...props }: DateRangePickerProps) {
  const selected: DateRange | undefined =
    value.from || value.to
      ? {
          from: value.from ? parseDay(value.from) : undefined,
          to: value.to ? parseDay(value.to) : undefined,
        }
      : undefined

  const start = value.to ? undefined : value.from // a start with no end: the next click is the end

  return (
    <DayPopover
      text={rangeText(value)}
      placeholder={placeholder}
      onClear={value.from || value.to ? () => onChange({}) : undefined}
      {...props}
    >
      {() => (
        <Calendar
          className="w-full"
          mode="range"
          locale={calendarLocale}
          weekStartsOn={1}
          selected={selected}
          defaultMonth={selected?.from ?? selected?.to}
          onSelect={(_, day) => {
            const picked = formatDay(day)
            if (!start) return onChange({ from: picked })
            // the second click ends it, whichever side of the start it falls
            onChange(picked < start ? { from: picked, to: start } : { from: start, to: picked })
          }}
        />
      )}
    </DayPopover>
  )
}
