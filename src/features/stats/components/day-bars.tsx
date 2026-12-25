import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/ui/tooltip'
import { perLocale, t } from '@/shared/i18n'

const dayFormat = perLocale((locale) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }))

// "2026-10-09" as "9 Oct": noon, so no timezone moves it to another day
function formatDay(day: string) {
  return dayFormat().format(new Date(`${day}T12:00:00`))
}

interface DayBarsProps {
  title: string
  days: { day: string; value: number }[]
  format: (value: number) => string
}

// One value a day as columns from a single baseline: thin, with a rounded cap, the height the only thing that varies.
// Hover says the day and its value; the busiest day is written out (a phone has no hover) and a table with every day is
// there for a screen reader
export function DayBars({ title, days, format }: DayBarsProps) {
  const max = Math.max(...days.map((each) => each.value), 0)
  const first = days.at(0)
  const last = days.at(-1)

  return (
    <figure className="flex flex-col gap-2 rounded-xl border bg-card p-4">
      <figcaption className="flex items-baseline justify-between gap-2">
        <span className="text-body font-medium">{title}</span>
        {max > 0 && <span className="text-body-sm text-muted-foreground">{t('Most in a day: {most}', { most: format(max) })}</span>}
      </figcaption>
      <div className="flex h-32 items-end gap-0.5 border-b" aria-hidden="true">
        {days.map(({ day, value }) => (
          <Tooltip key={day}>
            <TooltipTrigger asChild>
              <div className="flex h-full min-w-0 flex-1 items-end justify-center">
                <div
                  className="w-full max-w-6 rounded-t bg-primary"
                  style={{ height: max === 0 ? 0 : `${(value / max) * 100}%`, minHeight: value > 0 ? 2 : 0 }}
                />
              </div>
            </TooltipTrigger>
            <TooltipContent>
              {formatDay(day)}: {format(value)}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
      {first && last && (
        <div className="flex justify-between text-body-sm text-muted-foreground">
          <span>{formatDay(first.day)}</span>
          {first.day !== last.day && <span>{formatDay(last.day)}</span>}
        </div>
      )}
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {days.map(({ day, value }) => (
            <tr key={day}>
              <th scope="row">{formatDay(day)}</th>
              <td>{format(value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
