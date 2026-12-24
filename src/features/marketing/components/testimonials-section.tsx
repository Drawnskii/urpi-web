import { useState, type CSSProperties } from 'react'
import { QuoteIcon } from 'lucide-react'

import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar'
import { cn } from '@/shared/lib/utils'

import type { Testimonial } from '../model/testimonial'
import { MockPortrait } from './mock-portrait'

// Cards drawn on each side of the center one: enough to come in and leave out of sight on a wide screen
const CARDS_PER_SIDE = 5

interface TestimonialsSectionProps {
  testimonials: Testimonial[]
}

/** Testimonials that glide by on their own. Hovering, holding a finger on them or focusing them stops the
    wait for the next one; pressing a side card brings it to the center */
export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  // Counts up without end; a position is an index into the endless row of repeated testimonials
  const [center, setCenter] = useState(0)

  const count = testimonials.length
  if (count === 0) return null

  const half = Math.floor(count / 2)

  return (
    <section
      aria-label="Testimonials"
      className="w-full border-b border-border bg-background py-6 lg:py-8"
    >
      <div className="group/carousel relative">
        <ul className="relative h-88 overflow-clip mask-x-from-90% [--card-step:--spacing(76)] sm:[--card-step:--spacing(94)]">
          {Array.from({ length: CARDS_PER_SIDE * 2 + 1 }, (_, index) => {
            const offset = index - CARDS_PER_SIDE
            const position = center + offset
            const testimonialIndex = ((position % count) + count) % count

            return (
              <TestimonialCard
                key={position}
                testimonial={testimonials[testimonialIndex]}
                portrait={testimonialIndex}
                offset={offset}
                isTiltedRight={position % 2 === 0}
                // The row repeats to fill the screen: a screen reader hears each testimonial once
                isRepeat={offset < -half || offset >= count - half}
                onSelect={() => setCenter(position)}
              />
            )
          })}
        </ul>

        {/* The wait before the next card, never seen. Its end moves the row, so pausing it pauses the carousel */}
        <span
          key={center}
          aria-hidden="true"
          onAnimationEnd={() => setCenter((current) => current + 1)}
          className={cn(
            'absolute size-0 motion-safe:animate-dwell',
            'group-hover/carousel:[animation-play-state:paused]',
            'group-has-focus-visible/carousel:[animation-play-state:paused]',
            'group-active/carousel:[animation-play-state:paused]',
          )}
        />
      </div>
    </section>
  )
}

interface TestimonialCardProps {
  testimonial: Testimonial
  portrait: number
  offset: number
  isTiltedRight: boolean
  isRepeat: boolean
  onSelect: () => void
}

function TestimonialCard({
  testimonial,
  portrait,
  offset,
  isTiltedRight,
  isRepeat,
  onSelect,
}: TestimonialCardProps) {
  const isCenter = offset === 0

  return (
    <li
      aria-hidden={isRepeat || undefined}
      style={{ '--offset': offset } as CSSProperties}
      className={cn(
        'absolute top-1/2 left-1/2 h-72 w-72 rounded-xl border p-6 sm:w-88',
        'transform-[translate(calc(-50%+var(--offset)*var(--card-step)),calc(-50%+var(--card-shift)))_rotate(var(--card-tilt))]',
        'transition-[transform,background-color,border-color,color,box-shadow] duration-(--duration-glide) ease-glide motion-reduce:transition-none',
        isCenter
          ? 'z-10 border-primary bg-primary text-primary-foreground shadow-xl [--card-shift:--spacing(-3)] [--card-tilt:0deg]'
          : 'border-border bg-card text-card-foreground shadow-sm hover:border-primary/50 dark:hover:border-secondary/50',
        !isCenter && (isTiltedRight
          ? '[--card-shift:--spacing(3)] [--card-tilt:1.5deg]'
          : '[--card-shift:--spacing(1)] [--card-tilt:-1.5deg]'),
      )}
    >
      <figure className="flex h-full flex-col">
        <QuoteIcon
          aria-hidden="true"
          className={cn(
            'size-6 shrink-0 transition-colors duration-(--duration-glide) ease-glide motion-reduce:transition-none',
            isCenter ? 'text-secondary' : 'text-chart-5',
          )}
        />

        <blockquote className="mt-4 text-body sm:text-body-lg">{testimonial.quote}</blockquote>

        <figcaption className="mt-auto flex items-center gap-3 pt-4">
          <Avatar className="size-12">
            <AvatarFallback className="overflow-hidden">
              <MockPortrait variant={portrait} />
            </AvatarFallback>
          </Avatar>
          <span className="min-w-0">
            <span className="block font-heading text-h4">{testimonial.name}</span>
            <span className="block font-mono text-caption opacity-80">{testimonial.role}</span>
          </span>
        </figcaption>
      </figure>

      {/* Tab stops at the center card and its two neighbors only: the row has no end */}
      <button
        type="button"
        tabIndex={Math.abs(offset) <= 1 ? 0 : -1}
        aria-label={`Show ${testimonial.name}'s testimonial`}
        aria-current={isCenter || undefined}
        onClick={onSelect}
        className="absolute inset-0 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      />
    </li>
  )
}
