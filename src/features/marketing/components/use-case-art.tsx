import { useId, type ReactNode } from 'react'

import type { UseCaseId } from '../model/use-case'

const range = (length: number) => [...Array(length).keys()]

// One light for the six drawings: every shape is the same fill, lime where it faces the light and gone into the card
// where it turns away, so shapes laid over each other read as relief. A 360 × 320 canvas with 40 free above and
// below, cut by the card at its sides
const ART: Record<UseCaseId, ReactNode> = {
  // An answer going out in rings, at any hour
  'client-support': [200, 160, 120, 80, 40].map((radius) => <circle key={radius} cx={180} cy={190} r={radius} />),
  // The days of a month
  bookings: range(5).flatMap((week) =>
    range(6).map((day) => <rect key={`${week}-${day}`} x={day * 68 - 20} y={week * 68 - 4} width={60} height={60} rx={12} />),
  ),
  // Plates piled up, ready to go
  orders: range(6).map((plate) => <ellipse key={plate} cx={180} cy={280 - plate * 42} rx={180 - plate * 10} ry={56} />),
  // Rows of seats, seen from the back of the room
  enrollments: range(4).flatMap((row) =>
    range(6).map((seat) => (
      <path key={`${row}-${seat}`} d={`M${seat * 72 - 36 * (row % 2)} ${row * 72 + 160}v-88a36 36 0 0 1 72 0v88z`} />
    )),
  ),
  // Paper folded in pleats, like a receipt fed out
  payments: range(8).map((fold) => <rect key={fold} x={fold * 45} y={-40} width={45} height={400} />),
  // Everyone moving forward
  leads: range(7).map((step) => <path key={step} d={`M${280 - step * 64} -40h64l106 200-106 200h-64l106-200z`} />),
}

interface UseCaseArtProps {
  id: UseCaseId
}

/** What a use case is about, as a relief of one repeated shape */
export function UseCaseArt({ id }: UseCaseArtProps) {
  const fillId = useId()

  return (
    <svg
      viewBox="0 -40 360 400"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="use-case-art absolute inset-x-0 top-0 -z-10 h-100 w-full"
    >
      <linearGradient id={fillId} x1={0} y1={0} x2={1} y2={1}>
        <stop offset={0.1} stopColor="var(--secondary)" />
        <stop offset={0.5} stopColor="var(--chart-4)" />
        <stop offset={1} stopColor="var(--primary)" />
      </linearGradient>
      <g
        fill={`url(#${fillId})`}
        className="origin-center motion-safe:transition-transform motion-safe:duration-(--duration-glide) motion-safe:group-hover/use-case:scale-105"
      >
        {ART[id]}
      </g>
    </svg>
  )
}
