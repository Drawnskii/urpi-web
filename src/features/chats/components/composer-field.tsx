import type { ComponentProps, KeyboardEvent } from 'react'

import { Textarea } from '@/shared/components/ui/textarea'
import { cn } from '@/shared/lib/utils'

interface ComposerFieldProps extends ComponentProps<typeof Textarea> {
  onSend: () => void
}

// The composer's text box: grows with the text (shadcn's field-sizing-content, CSS only) up to
// 200px, then scrolls. Enter sends and Shift+Enter adds a new line, unless onKeyDown took the key
// (preventDefault)
export function ComposerField({ onSend, onKeyDown, className, ...props }: ComposerFieldProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.key !== 'Enter' || event.shiftKey) return
    event.preventDefault()
    onSend()
  }

  return (
    <Textarea
      rows={1}
      {...props}
      onKeyDown={handleKeyDown}
      className={cn(
        'max-h-50 min-h-10 pointer-coarse:min-h-11 resize-none rounded-none border-0 bg-transparent px-2 text-body-sm shadow-none focus-visible:ring-0 md:text-body-sm dark:bg-transparent',
        className,
      )}
    />
  )
}
