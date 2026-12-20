import type { ComponentProps, MouseEvent } from 'react'

import { navigate } from '../model/location'

// A link to a page of the admin app. With a modifier key the browser does its own (a new tab)
export function AdminLink({ href, onClick, children, ...props }: ComponentProps<'a'> & { href: string }) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(href)
  }

  return (
    <a href={href} onClick={handleClick} {...props}>
      {children}
    </a>
  )
}
