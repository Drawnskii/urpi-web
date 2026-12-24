import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
} from 'react'

import { cn } from '@/shared/lib/utils'

import type { UseCase } from '../model/use-case'
import { DwellTimer } from './dwell-timer'
import { WhatsAppButton } from './whatsapp-button'

// How far a finger travels across the cards to move them
const SWIPE_DISTANCE = 40
// Cards kept to the left of the first place, so there is always a neighbor in sight on both sides
const PLACES_BEHIND = 4

interface UseCasesSectionProps {
  headline: string
  /** Five or more: held twice, they fill the row from one edge of the screen to the other */
  cases: UseCase[]
  /** The WhatsApp number to write to, as it is read: "+593 …" */
  contactPhone: string
}

/** What Urpi gets done, a card each, in a row that glides by on its own and has no end, its neighbors
    peeking in from the sides. Hovering, holding a finger on it or focusing it stops the wait for the next
    one, and a swipe moves it by hand. With reduced motion it is a still grid */
export function UseCasesSection({ headline, cases, contactPhone }: UseCasesSectionProps) {
  // start: the case in the first place. move: how far the last glide went, backwards if negative
  const [{ start, move }, setSlide] = useState({ start: 0, move: 1 })
  const swipeFrom = useRef<number | null>(null)
  const count = cases.length
  // The row holds the cases twice: with one of each, a card would have to be at both sides at once
  const places = count * 2

  const glide = (step: number) =>
    setSlide((slide) => ({ start: (slide.start + step + places) % places, move: step }))

  // Brings a case to the first place, the shorter way round
  const show = useCallback(
    (id: string) => {
      const index = cases.findIndex((item) => item.id === id)
      if (index < 0) return
      setSlide((slide) => {
        const ahead = (index - slide.start + places) % places
        return ahead ? { start: index, move: ahead > places / 2 ? ahead - places : ahead } : slide
      })
    },
    [cases, places],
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

  function handlePointerDown(event: PointerEvent) {
    swipeFrom.current = event.pointerType === 'touch' ? event.clientX : null
  }

  function handlePointerUp(event: PointerEvent) {
    if (swipeFrom.current === null) return
    const travel = event.clientX - swipeFrom.current
    if (Math.abs(travel) > SWIPE_DISTANCE) glide(travel < 0 ? 1 : -1)
  }

  return (
    <section
      aria-labelledby="use-cases-section-heading"
      className="w-full border-b border-border bg-muted/40 py-12 lg:py-16"
    >
      <h2
        id="use-cases-section-heading"
        className="mx-auto max-w-2xl px-4 text-center text-h1 text-balance text-foreground"
      >
        {headline}
      </h2>

      <div
        onFocus={handleFocus}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="group/carousel relative mt-8 touch-pan-y overflow-clip [--gap:--spacing(4)] [--peek:--spacing(20)] sm:max-lg:[--gap:--spacing(6)] lg:mask-x-from-[calc(100%-var(--peek))]"
      >
        {/* From lg, three cards in the page's column, narrower if needed to leave the neighbors room */}
        <ul className="mx-4 grid grid-cols-1 gap-(--gap) sm:mx-6 lg:mx-auto lg:w-[min(var(--container-6xl)-(--spacing(12)),100%-2*var(--peek))] motion-reduce:lg:grid-cols-3">
          {[...cases, ...cases].map((item, index) => {
            // Places from the first one, negative to its left
            const place = ((index - start + PLACES_BEHIND + places) % places) - PLACES_BEHIND
            const isCopy = index >= count

            return (
              <UseCaseCard
                key={isCopy ? `${item.id}-copy` : item.id}
                useCase={item}
                contactPhone={contactPhone}
                place={place}
                isCopy={isCopy}
                // A card that wraps round jumps: gliding, it would cross the others
                isJumping={move > 0 ? place >= places - PLACES_BEHIND - move : place < -PLACES_BEHIND - move}
              />
            )
          })}
        </ul>

        <DwellTimer key={start} onEnd={() => glide(1)} />
      </div>

      <div className="mt-10 flex flex-col items-center gap-3 px-4 text-center">
        <h3 className="text-h3 text-foreground">Not Sure What You Need?</h3>
        <WhatsAppButton
          variant="outline"
          phone={contactPhone}
          message="Hi! I am not sure how Urpi would help my business."
        >
          Talk to us
        </WhatsAppButton>
      </div>
    </section>
  )
}

interface UseCaseCardProps {
  useCase: UseCase
  contactPhone: string
  place: number
  /** The second of its case: clickable, but unknown to links, the keyboard and screen readers */
  isCopy: boolean
  isJumping: boolean
}

function UseCaseCard({ useCase, contactPhone, place, isCopy, isJumping }: UseCaseCardProps) {
  return (
    <li
      id={isCopy ? undefined : useCase.id}
      aria-hidden={isCopy || undefined}
      style={{ '--place': place } as CSSProperties}
      className={cn(
        'flex scroll-mt-24 flex-col items-start overflow-hidden rounded-xl border border-border bg-card p-6 text-card-foreground xl:p-8',
        // The carousel: every card in the same cell, each moved to its place
        'motion-safe:col-start-1 motion-safe:row-start-1 motion-safe:w-[min(80vw,--spacing(96))] motion-safe:lg:w-[calc((100%-2*var(--gap))/3)]',
        'motion-safe:transform-[translateX(calc(var(--place)*(100%+var(--gap))))] motion-safe:transition-transform motion-safe:duration-(--duration-glide) motion-safe:ease-glide',
        isJumping && 'motion-safe:transition-none',
        isCopy && 'motion-reduce:hidden',
      )}
    >
      <h3 className="text-h4 text-muted-foreground">{useCase.title}</h3>

      {/* TODO: the illustration goes in here. It may be wider than the card, which cuts it at its edges */}
      <div
        aria-hidden="true"
        className="my-6 flex h-60 w-full items-center justify-center rounded-lg border border-dashed border-border bg-muted/50"
      />

      <p className="mb-6 font-heading text-h2">{useCase.outcome}</p>

      <WhatsAppButton
        className="mt-auto"
        tabIndex={isCopy ? -1 : undefined}
        phone={contactPhone}
        message={useCase.message}
      >
        {useCase.action}
      </WhatsAppButton>
    </li>
  )
}
