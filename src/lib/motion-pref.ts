import { useSyncExternalStore } from 'react'

/* Motion is part of the design, so there is no switch for it anywhere on the site.
   The one exception is the visitor's own system setting ("reduce motion" in the operating
   system), which is an accessibility need rather than a preference, so it is still respected. */

const listeners = new Set<() => void>()
const reducedQuery = () => matchMedia('(prefers-reduced-motion: reduce)')

export const systemWantsLessMotion = () => reducedQuery().matches

/** Write the effective setting to <html data-motion> and tell the lab and the UI. */
export function applyMotion() {
  const enabled = !systemWantsLessMotion()
  document.documentElement.dataset.motion = enabled ? 'on' : 'off'
  window.dispatchEvent(new CustomEvent('portfolio:motionchange', { detail: { enabled } }))
  listeners.forEach((listener) => listener())
  return enabled
}

let watching = false
function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!watching) {
    watching = true
    reducedQuery().addEventListener('change', applyMotion)
  }
  return () => {
    listeners.delete(listener)
  }
}

/** True unless the visitor's system asks for reduced motion. */
export function useMotionOn() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.motion !== 'off',
    () => true,
  )
}
