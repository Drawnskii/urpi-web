import { useQuery } from '@tanstack/react-query'
import { useId, useRef, useState, type ChangeEvent, type KeyboardEvent, type SyntheticEvent } from 'react'

import { savedReplyQueries } from '../api/saved-reply-queries'
import { insertReply, matchSavedReplies, slashToken, type SavedReply } from '../model/saved-reply'

// The "/" list over a text box: open while the caret is on a "/word" and the box has the focus.
// Arrows move, Enter or Tab insert, Escape closes it for that "/". Spread fieldProps on the box and
// pass it onKeyDown, which takes the list's keys (preventDefault)
export function useSavedReplyPicker(text: string, onTextChange: (text: string) => void) {
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const [caret, setCaret] = useState(0)
  const [isFocused, setIsFocused] = useState(false)
  const [dismissed, setDismissed] = useState<number | null>(null) // where the closed list's "/" is
  const [highlighted, setHighlighted] = useState(0)
  const listId = useId()

  const token = slashToken(text, caret)
  const isOpen = isFocused && token !== null && token.start !== dismissed
  const replies = useQuery({ ...savedReplyQueries.list(), enabled: isOpen })
  const matches = isOpen ? matchSavedReplies(replies.data ?? [], token.query) : []
  const active = Math.min(highlighted, matches.length - 1)
  const optionId = (index: number) => `${listId}-${index}`

  function pick(reply: SavedReply) {
    if (!token) return
    const next = insertReply(text, token, reply.content)
    onTextChange(next.text)
    setCaret(next.caret)
    // After React puts the new text in the box, which would leave the caret at its end
    requestAnimationFrame(() => fieldRef.current?.setSelectionRange(next.caret, next.caret))
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!isOpen || event.shiftKey) return
    if (event.key === 'Escape') setDismissed(token.start)
    else if (matches.length === 0) return // nothing to choose: Enter sends, as always
    else if (event.key === 'ArrowDown') setHighlighted((active + 1) % matches.length)
    else if (event.key === 'ArrowUp') setHighlighted((active - 1 + matches.length) % matches.length)
    else if (event.key === 'Enter' || event.key === 'Tab') pick(matches[active])
    else return
    event.preventDefault()
  }

  // The text or the caret moved
  function track({ value, selectionStart }: HTMLTextAreaElement) {
    if (!slashToken(value, selectionStart)) setDismissed(null) // a "/" typed there again opens it
    setCaret(selectionStart)
  }

  return {
    isOpen,
    isLoading: replies.isPending,
    error: replies.error,
    hasReplies: Boolean(replies.data?.length),
    matches,
    active,
    listId,
    optionId,
    pick,
    onKeyDown,
    onChange(event: ChangeEvent<HTMLTextAreaElement>) {
      setHighlighted(0)
      track(event.target)
    },
    fieldProps: {
      ref: fieldRef,
      onSelect: (event: SyntheticEvent<HTMLTextAreaElement>) => track(event.currentTarget),
      onFocus: () => setIsFocused(true),
      onBlur: () => setIsFocused(false),
      'aria-autocomplete': 'list' as const,
      'aria-controls': isOpen ? listId : undefined,
      'aria-activedescendant': isOpen && matches.length > 0 ? optionId(active) : undefined,
    },
  }
}

export type SavedReplyPickerState = ReturnType<typeof useSavedReplyPicker>
