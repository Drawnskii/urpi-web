import { cn } from '@/shared/lib/utils'

interface DwellTimerProps {
  onEnd: () => void
}

/** A carousel's wait before it moves, never seen: it calls onEnd once the dwell is over. It goes inside an
    element with `group/carousel`, and hovering, holding or focusing that one, or having something in it
    open, stops the wait. Give it a new
    key to start over. With reduced motion it never ends */
export function DwellTimer({ onEnd }: DwellTimerProps) {
  return (
    <span
      aria-hidden="true"
      onAnimationEnd={onEnd}
      className={cn(
        'absolute size-0 motion-safe:animate-dwell',
        'group-hover/carousel:[animation-play-state:paused]',
        'group-has-focus-visible/carousel:[animation-play-state:paused]',
        'group-active/carousel:[animation-play-state:paused]',
        'group-has-data-[state=open]/carousel:[animation-play-state:paused]',
      )}
    />
  )
}
