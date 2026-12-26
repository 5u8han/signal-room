import { useSyncExternalStore } from 'react'

export type ThemeChoice = 'system' | 'dark' | 'light' | 'evening'
export type ThemeName = 'dark' | 'light' | 'evening'

export const themeChoices: { id: ThemeChoice; label: string; hint: string }[] = [
  { id: 'system', label: 'System', hint: 'Follow your device' },
  { id: 'evening', label: 'Dusk', hint: 'The room, lamp lit' },
  { id: 'dark', label: 'Night', hint: 'Lamp turned down' },
  { id: 'light', label: 'Day', hint: 'Paper and daylight' },
]

function subscribe(listener: () => void) {
  window.addEventListener('portfolio:themechange', listener)
  return () => window.removeEventListener('portfolio:themechange', listener)
}

/** The visitor's saved choice (or "system"). The boot script and theme.js keep <html> current. */
export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(
    subscribe,
    () => (document.documentElement.dataset.themePreference as ThemeChoice | undefined) ?? 'system',
    () => 'system',
  )
}

/** The theme actually on screen right now. */
export function useThemeName(): ThemeName {
  return useSyncExternalStore(
    subscribe,
    () => (document.documentElement.dataset.theme as ThemeName | undefined) ?? 'evening',
    () => 'evening',
  )
}

type PointerLike = { currentTarget: EventTarget | null; detail?: number; clientX?: number; clientY?: number }

/** Change the theme. The click point is captured first, because React clears currentTarget after the handler. */
export async function chooseTheme(choice: ThemeChoice, event?: PointerLike) {
  const snapshot = event
    ? { currentTarget: event.currentTarget, detail: event.detail, clientX: event.clientX, clientY: event.clientY }
    : undefined
  const theme = await import('./theme.js')
  theme.initializeTheme()
  await theme.setTheme(choice, snapshot)
}

const DARK_KEY = 'sub-dark'

/** The dark theme the header switch returns to: Dusk, unless the visitor last left Night. */
export function rememberedDark(): 'evening' | 'dark' {
  try {
    return localStorage.getItem(DARK_KEY) === 'dark' ? 'dark' : 'evening'
  } catch {
    return 'evening'
  }
}

/** The header switch. From a dark theme it goes to Day; from Day it goes back to the dark theme the visitor last used.
 *  Dusk and Night stay reachable from the command palette. */
export async function toggleTheme(event?: PointerLike) {
  const shown = document.documentElement.dataset.theme as ThemeName | undefined
  if (shown === 'light') return chooseTheme(rememberedDark(), event)
  try {
    localStorage.setItem(DARK_KEY, shown === 'dark' ? 'dark' : 'evening')
  } catch {
    // Private mode: the switch still works, it just forgets which dark room you were in.
  }
  return chooseTheme('light', event)
}
