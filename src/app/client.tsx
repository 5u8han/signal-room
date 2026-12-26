import { StrictMode, type ReactElement } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '../styles/main.css'

/** Production pages arrive prerendered, so hydrate; the dev server sends an empty root, so render. */
export function mount(app: ReactElement) {
  const root = document.getElementById('root')
  if (!root) throw new Error('#root is missing')
  const tree = <StrictMode>{app}</StrictMode>
  if (root.firstElementChild) hydrateRoot(root, tree)
  else createRoot(root).render(tree)
}
