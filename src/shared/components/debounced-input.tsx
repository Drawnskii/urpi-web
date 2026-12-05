import { useEffect, useRef, useState, type ComponentProps } from 'react'

import { Input } from '@/shared/components/ui/input'
import { useDebouncedValue } from '@/shared/hooks'

interface DebouncedInputProps extends Omit<ComponentProps<typeof Input>, 'value' | 'onChange'> {
  value: string
  onCommit: (value: string) => void // once the typing pauses
}

// A field whose value reaches the page (and the address) after a pause, not on every key; it follows the page when
// the value changes from elsewhere (a cleared filter, the back button)
export function DebouncedInput({ value, onCommit, ...props }: DebouncedInputProps) {
  const [text, setText] = useState(value)
  const debounced = useDebouncedValue(text)
  const committed = useRef(value)

  useEffect(() => {
    // Only what was typed and has paused: while the page clears the value, the debounce still holds the old text for a
    // moment, and a re-render then must not commit it again
    if (debounced === text && debounced !== committed.current) {
      committed.current = debounced
      onCommit(debounced)
    }
  }, [debounced, text, onCommit])

  useEffect(() => {
    if (value !== committed.current) {
      committed.current = value
      setText(value)
    }
  }, [value])

  return <Input {...props} value={text} onChange={(event) => setText(event.target.value)} />
}
