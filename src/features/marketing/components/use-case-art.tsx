import type { ReactNode } from 'react'

import type { UseCaseId } from '../model/use-case'

const CALENDAR_DAYS = [5, 10, 15]
const CALENDAR_WEEKS = [11, 16]
const BOOKED = { day: 10, week: 11 }

// Drawn by Lucide's rules, filled in: a 24 grid with 2 free around, every line 1.5 thick with round ends,
// corners of 2, and 1 between shapes that go together. What is inside a shape is centered in it, straight
// on it. primary is the object, chart-4 its second part and secondary the part to look at
const ART: Record<UseCaseId, ReactNode> = {
  // A question, and its answer being written, in the chat's bubbles
  'client-support': (
    <>
      <path d="M4 2h9a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2H2.5a.5.5 0 0 1-.5-.5V4a2 2 0 0 1 2-2z" className="fill-primary" />
      <path d="M6.9 5.1a1.7 1.7 0 0 1 3.3.6c0 1.1-1.7 1.2-1.7 2.1M8.5 9.6h.01" className="stroke-primary-foreground" />
      <path d="M11 12.5h9a2 2 0 0 1 2 2V21.5a.5.5 0 0 1-.5.5H11a2 2 0 0 1-2-2v-5.5a2 2 0 0 1 2-2z" className="fill-secondary" />
      <path d="M12.5 17.25h.01M15.5 17.25h.01M18.5 17.25h.01" className="stroke-primary" />
    </>
  ),
  // A calendar with a day taken
  bookings: (
    <>
      <path d="M5 4h14a2 2 0 0 1 2 2v2H3V6a2 2 0 0 1 2-2z" className="fill-chart-4" />
      <path d="M8 2.75v2M16 2.75v2" className="stroke-chart-4" />
      <path d="M3 9h18v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" className="fill-primary" />
      {CALENDAR_WEEKS.flatMap((week) =>
        CALENDAR_DAYS.map((day) => (
          <rect
            key={`${day}-${week}`}
            x={day}
            y={week}
            width={4}
            height={4}
            rx={1}
            className={day === BOOKED.day && week === BOOKED.week ? 'fill-secondary' : 'fill-chart-4'}
          />
        )),
      )}
    </>
  ),
  // A bag with everything right in it
  orders: (
    <>
      <rect x={3} y={7} width={18} height={15} rx={2} className="fill-primary" />
      <path d="M8 10.5V6.75a4 4 0 0 1 8 0v3.75" className="stroke-chart-4" />
      <path d="m8.5 16.5 2.5 2.5 4.5-4.5" className="stroke-secondary" />
    </>
  ),
  // A graduation cap
  enrollments: (
    <>
      <path d="M6 10v6.5a6 3 0 0 0 12 0V10z" className="fill-secondary" />
      <path d="M21 13.25v3.5" className="stroke-chart-4" />
      {/* Its outline, the card's color, is the gap from what is under it */}
      <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" className="fill-primary stroke-card stroke-2 [paint-order:stroke]" />
    </>
  ),
  // A receipt for a payment
  payments: (
    <>
      {/* Its outline only rounds the teeth */}
      <path d="M4.5 4A1.5 1.5 0 0 1 6 2.5h12A1.5 1.5 0 0 1 19.5 4v17.5l-2.5-2-2.5 2-2.5-2-2.5 2-2.5-2-2.5 2z" className="fill-primary stroke-primary stroke-1" />
      <path d="M14.5 5.75h-3.75a1.5 1.5 0 0 0 0 3h2.5a1.5 1.5 0 0 1 0 3H9.5M12 4.75v8" className="stroke-secondary" />
      <path d="M8 16h8" className="stroke-chart-4" />
    </>
  ),
  // A person added to the list
  leads: (
    <>
      <circle cx={9} cy={7} r={4} className="fill-primary" />
      <path d="M2 19a7 7 0 0 1 14 0 2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" className="fill-secondary" />
      <path d="M19 4.75v4.5M16.75 7h4.5" className="stroke-chart-4" />
    </>
  ),
}

interface UseCaseArtProps {
  id: UseCaseId
}

/** What a use case is about, as one large icon in the middle of its card */
export function UseCaseArt({ id }: UseCaseArtProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="my-6 h-60 w-full"
    >
      {ART[id]}
    </svg>
  )
}
