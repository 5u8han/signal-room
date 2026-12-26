import { useEffect, useState } from 'react'
import { rememberedDark, toggleTheme, useThemeName } from '@/lib/theme-state'

// The rays of the existing Sun icon, so the switch and the rest of the icon set agree.
const rays = 'M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6'
const crescent = 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z'

/** One switch between Day and the dark rooms. What it shows comes from the theme on <html> (see .tswitch in
 *  main.css), so it is right on first paint and never slides on load. React only handles the click and the labels. */
export function ThemeSwitch() {
  const dark = useThemeName() !== 'light'
  const [back, setBack] = useState('Dusk')
  useEffect(() => setBack(rememberedDark() === 'dark' ? 'Night' : 'Dusk'), [dark])

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark theme"
      title={dark ? 'Switch to Day' : `Switch to ${back}`}
      className="tswitch"
      onClick={(event) => void toggleTheme(event)}
    >
      <span className="tswitch-track" aria-hidden="true">
        <span className="tswitch-stars" />
        <span className="tswitch-cloud" />
        <span className="tswitch-knob">
          <svg viewBox="0 0 24 24" width="17" height="17" focusable="false">
            <g className="tswitch-sun" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <circle cx="12" cy="12" r="4" fill="currentColor" stroke="none" />
              <path d={rays} />
            </g>
            <path className="tswitch-moon" d={crescent} fill="currentColor" />
          </svg>
        </span>
      </span>
    </button>
  )
}
