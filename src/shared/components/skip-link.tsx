import type { MouseEvent } from 'react'

import { t } from '@/shared/i18n'

/** The id of what the link goes to, which also needs tabIndex={-1} to take the focus */
export const CONTENT_ID = 'content'

// Tab's first stop: past the header and the navigation, to what the page is about. Seen only while focused
export function SkipLink() {
  // Moves the focus itself: following the anchor would add to the address and the history
  function handleClick(event: MouseEvent) {
    event.preventDefault()
    document.getElementById(CONTENT_ID)?.focus()
  }

  return (
    <a
      href={`#${CONTENT_ID}`}
      onClick={handleClick}
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-100 focus:rounded-md focus:border focus:bg-background focus:px-3 focus:py-2 focus:text-body-sm"
    >
      {t('Skip to content')}
    </a>
  )
}
