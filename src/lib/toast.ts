export const TOAST_EVENT = 'portfolio:toast'

/** Show a short status message at the bottom of the page. */
export function toast(message: string) {
  window.dispatchEvent(new CustomEvent<string>(TOAST_EVENT, { detail: message }))
}
