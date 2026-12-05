import { SearchIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

import { DebouncedInput } from '@/shared/components/debounced-input'
import { cn } from '@/shared/lib/utils'

interface SearchInputProps extends Omit<ComponentProps<typeof DebouncedInput>, 'type' | 'className'> {
  className?: string // the box's width; the field fills it
}

// The search field of a list: the magnifier at the right, centered on the field, and the text reaching the page after
// a pause (see DebouncedInput). Give it an `aria-label`: there is no visible one
export function SearchInput({ className, ...props }: SearchInputProps) {
  return (
    <div className={cn('relative min-w-48 flex-1 md:max-w-72', className)}>
      <DebouncedInput
        type="search"
        className="pr-8 [&::-webkit-search-cancel-button]:appearance-none"
        {...props}
      />
      <SearchIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  )
}
