import { Link } from '@tanstack/react-router'

import { t } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

import type { SavedReplyPickerState } from '../hooks/use-saved-reply-picker'

// What the "/" list says instead of replies
function emptyNotice({ isLoading, error, hasReplies }: SavedReplyPickerState) {
  if (error) return t('Couldn\'t load your saved replies. {message}', { message: error.message })
  if (isLoading) return t('Loading saved replies…')
  return hasReplies ? t('No saved reply matches') : t('No saved replies yet')
}

// A ref for the highlighted option: called when the highlight reaches it
function keepInView(option: HTMLLIElement | null) {
  option?.scrollIntoView({ block: 'nearest' })
}

// The "/" list, above the text box. Pressing in it keeps the focus in the box. The WAI-ARIA listbox
// a text box drives (aria-activedescendant, the keys on the box): no native element is one, and its
// options never take the focus
export function SavedReplyPicker({ picker }: { picker: SavedReplyPickerState }) {
  const { listId, optionId, matches, active } = picker

  return (
    <div role="presentation" className="flex flex-col gap-1 border-b pb-2" onMouseDown={(event) => event.preventDefault()}>
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role, jsx-a11y/no-noninteractive-element-to-interactive-role */}
      <ul id={listId} role="listbox" aria-label={t('Saved replies')} className="max-h-48 overflow-y-auto">
        {matches.map((reply, index) => (
          // oxlint-disable-next-line jsx-a11y/click-events-have-key-events
          <li
            key={reply.id}
            id={optionId(index)}
            ref={index === active ? keepInView : undefined}
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role, jsx-a11y/no-noninteractive-element-to-interactive-role
            role="option"
            aria-selected={index === active}
            onClick={() => picker.pick(reply)}
            className={cn(
              'flex shrink-0 items-baseline gap-2 rounded-md px-2 py-1 hover:bg-accent/60',
              index === active && 'bg-accent text-accent-foreground',
            )}
          >
            <span className="shrink-0 font-mono text-label">/{reply.shortcut}</span>
            <span className="truncate text-body-sm text-muted-foreground">{reply.content}</span>
          </li>
        ))}
      </ul>
      {matches.length === 0 && <output className="px-2 text-body-sm text-muted-foreground">{emptyNotice(picker)}</output>}
      <Link to="/saved-replies" className="self-start px-2 text-body-sm">
        {t('Manage saved replies')}
      </Link>
    </div>
  )
}
