import type { CSSProperties } from 'react'

/** An endless row of chips. Pure CSS, so it costs nothing per frame; hovering pauses it. */
export function Marquee({ items, seconds = 70, reverse = false }: { items: string[]; seconds?: number; reverse?: boolean }) {
  const row = (hidden: boolean) => (
    <ul className="marquee-track" aria-hidden={hidden || undefined}>
      {items.map((label) => (
        <li key={label} className="chip">
          {label}
        </li>
      ))}
    </ul>
  )
  return (
    <div className="marquee" style={{ '--marquee-s': `${seconds}s`, '--marquee-dir': reverse ? 'reverse' : 'normal' } as CSSProperties}>
      {row(false)}
      {row(true)}
    </div>
  )
}
