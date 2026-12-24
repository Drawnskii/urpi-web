import { cn } from '@/shared/lib/utils'

const TONES = ['text-chart-1', 'text-chart-2', 'text-chart-3', 'text-chart-4']

// Drawn behind the head: short, bob, bun
const HAIR = [
  'M20 27c0-9 5-14 12-14s12 5 12 14v3H20z',
  'M18 28c0-10 6-16 14-16s14 6 14 16v13H18z',
  'M32 5a5.5 5.5 0 0 1 4.6 8.5C41.5 15.5 44 20 44 27v3H20v-3c0-7 2.5-11.5 7.4-13.5A5.5 5.5 0 0 1 32 5z',
]

interface MockPortraitProps {
  /** Picks the background and the hair, so neighbors don't look the same */
  variant: number
}

/** A made-up profile picture, until testimonials come with real photos */
export function MockPortrait({ variant }: MockPortraitProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={cn('size-full', TONES[variant % TONES.length])}
    >
      <rect width="64" height="64" fill="currentColor" />
      <path d={HAIR[variant % HAIR.length]} className="fill-primary" />
      <path d="M10 64c0-12 9-19 22-19s22 7 22 19z" className="fill-primary" />
      <path d="M27 37h10v9a5 5 0 0 1-10 0z" className="fill-secondary" />
      <ellipse cx="32" cy="30" rx="9" ry="11" className="fill-secondary" />
      <path d="M22.5 28c0-8 4-11 9.5-11s9.5 3 9.5 11c-3-1-5-3-6-5.5-3 3.5-8 5-13 5.5z" className="fill-primary" />
    </svg>
  )
}
