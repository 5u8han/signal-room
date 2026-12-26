import { renderToString } from 'react-dom/server'
import { App, type PageId } from '@/app/App'
import { Experience } from '@/pages/Experience'
import { Home } from '@/pages/Home'
import { Radio } from '@/pages/Radio'
import { Skills } from '@/pages/Skills'

const pages = { home: Home, experience: Experience, skills: Skills, radio: Radio } satisfies Record<PageId, () => React.JSX.Element>

/** Used by scripts/prerender.mjs at build time: the same tree the browser hydrates. */
export function render(page: PageId) {
  const Page = pages[page]
  return renderToString(
    <App page={page}>
      <Page />
    </App>,
  )
}
