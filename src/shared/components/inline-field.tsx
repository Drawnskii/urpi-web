import { useState, type ComponentProps } from 'react'

import { Input } from '@/shared/components/ui/input'
import { useWriteLock } from '@/shared/hooks'

interface InlineFieldProps extends Pick<ComponentProps<typeof Input>, 'inputMode' | 'placeholder' | 'className'> {
  label: string // the field's accessible name: there is no visible label in a table's row
  value: string // as the server has it; '' for none
  check: (text: string) => string | undefined // why the text can't be saved, if it can't
  save: (text: string) => Promise<unknown> // rejects when the server says no: the field goes back to the server's value
}

// A value edited in place, in a row: saved when the field loses focus or Enter is pressed, put back by Escape. What can't
// be saved says why and is not sent. The row remounts it (by key) when the server's value changes
export function InlineField({ label, value, check, save, ...props }: InlineFieldProps) {
  const [text, setText] = useState(value)
  const lock = useWriteLock()
  const error = check(text)

  async function commit() {
    if (text.trim() === value || error) return
    try {
      await save(text.trim())
    } catch {
      setText(value) // the caller has said why
    }
  }

  return (
    <>
      <Input
        {...props}
        aria-label={label}
        readOnly={lock !== null}
        title={lock ?? undefined}
        value={text}
        aria-invalid={Boolean(error)}
        onChange={(event) => setText(event.target.value)}
        onBlur={() => void commit()}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
          if (event.key === 'Escape') setText(value)
        }}
      />
      {error && (
        <span role="alert" className="sr-only">
          {label}: {error}
        </span>
      )}
    </>
  )
}
