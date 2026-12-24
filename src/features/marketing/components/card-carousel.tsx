import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'

import { cn } from '@/shared/lib/utils'

import { DwellTimer } from './dwell-timer'

// How far a finger travels across the cards to move them
const SWIPE_DISTANCE = 40
// Cards kept to the left of the first place, so there is always a neighbor in sight on both sides
const PLACES_BEHIND = 4

interface CardCarouselProps<Item extends { id: string }> {
  /** Five or more: held twice, they fill the row from one edge of the screen to the other. A card's id is
      its address on the page */
  items: Item[]
  /** A card's look; where it stands is the carousel's */
  cardClassName: string
  /** What goes in a card. Its buttons and links are `relative`, over the one that covers the card; a copy's belong
      out of the tab order */
  children: (item: Item, isCopy: boolean) => ReactNode
}

/** Cards in a row that glides by on its own and has no end, their neighbors peeking in from the sides.
    Holding a finger on it, focusing it or having a card's dialog open stops the wait for the next one. Pressing
    a card brings it to the middle, and a swipe moves the row by hand. With reduced motion it is a still grid */
export function CardCarousel<Item extends { id: string }>({ items, cardClassName, children }: CardCarouselProps<Item>) {
  // start: the item in the first place. move: how far the last glide went, backwards if negative
  const [{ start, move }, setSlide] = useState({ start: 0, move: 1 })
  const swipeFrom = useRef<number | null>(null)
  const count = items.length
  // The row holds the items twice: with one of each, a card would have to be at both sides at once
  const places = count * 2

  const glide = (step: number) =>
    setSlide((slide) => ({ start: (slide.start + step + places) % places, move: step }))

  // Brings a card to the first place, the shorter way round
  const show = useCallback(
    (id: string) => {
      const index = items.findIndex((item) => item.id === id)
      if (index < 0) return
      setSlide((slide) => {
        const ahead = (index - slide.start + places) % places
        return ahead ? { start: index, move: ahead > places / 2 ? ahead - places : ahead } : slide
      })
    },
    [items, places],
  )

  // A link to a card (the header's Features menu) brings it into view
  useEffect(() => {
    const showLinked = () => show(window.location.hash.slice(1))
    showLinked()
    window.addEventListener('hashchange', showLinked)
    return () => window.removeEventListener('hashchange', showLinked)
  }, [show])

  // Tabbing to a card's button brings the card into view; a click doesn't move it
  function handleFocus(event: FocusEvent) {
    const card = event.target.closest('li')
    if (card && event.target.matches(':focus-visible')) show(card.id)
  }

  function handlePress({ currentTarget: card }: MouseEvent<HTMLButtonElement>, place: number) {
    const rowWidth = card.closest('ul')?.offsetWidth ?? 0
    const middle = Math.floor(rowWidth / card.offsetWidth / 2)
    if (place !== middle) glide(place - middle)
  }

  function handlePointerDown(event: PointerEvent) {
    // A dialog opened from a card is a portal: React brings its touches here too
    const isOnRow = event.currentTarget.contains(event.target as Node)
    swipeFrom.current = isOnRow && event.pointerType === 'touch' ? event.clientX : null
  }

  function handlePointerUp(event: PointerEvent) {
    if (swipeFrom.current === null) return
    const travel = event.clientX - swipeFrom.current
    if (Math.abs(travel) > SWIPE_DISTANCE) glide(travel < 0 ? 1 : -1)
  }

  return (
    <div
      onFocus={handleFocus}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="group/carousel relative mt-8 touch-pan-y overflow-clip [--gap:--spacing(4)] [--peek:--spacing(20)] sm:max-lg:[--gap:--spacing(6)] lg:mask-x-from-[calc(100%-var(--peek))]"
    >
      {/* From lg, three cards in the page's column, narrower if needed to leave the neighbors room */}
      <ul className="mx-4 grid grid-cols-1 gap-(--gap) sm:mx-6 lg:mx-auto lg:w-[min(var(--container-6xl)-(--spacing(12)),100%-2*var(--peek))] motion-reduce:lg:grid-cols-3">
        {[...items, ...items].map((item, index) => {
          // Places from the first one, negative to its left
          const place = ((index - start + PLACES_BEHIND + places) % places) - PLACES_BEHIND
          // The second of its item: unknown to links and screen readers
          const isCopy = index >= count
          // A card that wraps round jumps: gliding, it would cross the others
          const isJumping = move > 0 ? place >= places - PLACES_BEHIND - move : place < -PLACES_BEHIND - move

          return (
            <li
              key={isCopy ? `${item.id}-copy` : item.id}
              id={isCopy ? undefined : item.id}
              aria-hidden={isCopy || undefined}
              style={{ '--place': place } as CSSProperties}
              className={cn(
                'scroll-mt-24',
                cardClassName,
                // Every card in the same cell, each moved to its place
                'motion-safe:col-start-1 motion-safe:row-start-1 motion-safe:w-[min(80vw,--spacing(96))] motion-safe:lg:w-[calc((100%-2*var(--gap))/3)]',
                'motion-safe:transform-[translateX(calc(var(--place)*(100%+var(--gap))))] motion-safe:transition-transform motion-safe:duration-(--duration-glide) motion-safe:ease-glide',
                isJumping && 'motion-safe:transition-none',
                isCopy && 'motion-reduce:hidden',
              )}
            >
              {/* For the pointer alone: the keyboard brings a card by its buttons */}
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onClick={(event) => handlePress(event, place)}
                className="absolute inset-0 motion-reduce:hidden"
              />
              {children(item, isCopy)}
            </li>
          )
        })}
      </ul>

      <DwellTimer key={start} onEnd={() => glide(1)} />
    </div>
  )
}
