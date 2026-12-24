import type { ComponentType } from 'react'

// The drawings' rules: a 360 × 160 canvas, 8 between shapes, corners of 4 and five tones from deep to lime,
// the further it got the brighter. What leaves the canvas at its sides is cut by the card
const TONES = ['text-chart-5', 'text-chart-4', 'text-chart-3', 'text-chart-2', 'text-secondary']
const GAP = 8

const range = (length: number) => [...Array(length).keys()]
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

// A skyline that grows a floor at a time, its windows in line
function Towers() {
  const pitch = (360 + GAP) / 6
  const width = pitch - GAP
  return range(6).map((tower) => {
    const x = tower * pitch
    const top = 128 - tower * 24
    return (
      <g key={tower}>
        <rect x={x} y={top} width={width} height={160 - top} rx={4} className={TONES[Math.max(tower - 1, 0)]} />
        {range(tower + 1).map((floor) => (
          <rect key={floor} x={x + 8} y={top + 12 + floor * 24} width={width - 16} height={8} rx={4} className="text-primary" />
        ))}
      </g>
    )
  })
}

// Slats leaning forward in two floors, like a façade's
function Slats() {
  return (
    <g transform="skewX(-20)">
      {range(2).map((row) =>
        range(14).map((slat) => (
          <rect
            key={`${row}-${slat}`}
            x={slat * 32 + row * 16}
            y={row * (76 + GAP)}
            width={24}
            height={76}
            rx={4}
            className={TONES[clamp(Math.floor(slat / 2) - row, 0, 4)]}
          />
        )),
      )}
    </g>
  )
}

// A cube seen from a corner, 56 × 58 around its middle: its whole outline, then its right and top faces
const CUBE = 'M-3.6-26.2Q0-28 3.6-26.2L24.4-15.8Q28-14 28-10V12Q28 16 24.4 17.8L3.6 28.2Q0 30-3.6 28.2L-24.4 17.8Q-28 16-28 12V-10Q-28-14-24.4-15.8Z'
const CUBE_RIGHT = 'M0 0 24.4-12.2V-15.8Q28-14 28-10V12Q28 16 24.4 17.8L3.6 28.2Q0 30 0 28Z'
const CUBE_TOP = 'M0 0-24.4-12.2Q-28-14-24.4-15.8L-3.6-26.2Q0-28 3.6-26.2L24.4-15.8Q28-14 24.4-12.2Z'

// Three rows of cubes, nested in each other
function Cubes() {
  return range(3).map((row) =>
    range(7).map((column) => {
      // Never the first or the last tone: each face needs one of its own
      const tone = clamp(column - row, 1, 3)
      return (
        <g key={`${row}-${column}`} transform={`translate(${column * 64 + (row % 2) * 32 - 12} ${28 + row * 51})`}>
          <path d={CUBE} className={TONES[tone]} />
          <path d={CUBE_RIGHT} className={TONES[tone - 1]} />
          <path d={CUBE_TOP} className={TONES[tone + 1]} />
        </g>
      )
    }),
  )
}

// Rings spreading from the middle of the floor, 24 thick, the closest the brightest and whole
function Rings() {
  return TONES.map((tone, ring) => {
    const radius = 160 - ring * (24 + GAP)
    return (
      <g key={tone}>
        <circle cx={180} cy={160} r={radius} className={tone} />
        {ring < TONES.length - 1 && <circle cx={180} cy={160} r={radius - 24} className="text-primary" />}
      </g>
    )
  })
}

const ART: ComponentType[] = [Towers, Slats, Cubes, Rings]

interface ResultArtProps {
  /** Picks the drawing, so neighbors don't look the same */
  variant: number
}

/** What stands above a result: a pattern that rises and brightens, as wide as its room */
export function ResultArt({ variant }: ResultArtProps) {
  const Art = ART[variant % ART.length]
  return (
    <svg viewBox="0 0 360 160" fill="currentColor" aria-hidden="true" className="w-full">
      <Art />
    </svg>
  )
}
