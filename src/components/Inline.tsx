import type { ReactNode } from 'react'

const LINK = /(\[[^\]]+\]\([^)]+\))/g
const ONE = /^\[([^\]]+)\]\(([^)]+)\)$/

/** Render copy that may hold [label](href) links, the only markup the content file uses. */
export function Inline({ text }: { text: string }) {
  const nodes: ReactNode[] = text.split(LINK).map((part, index) => {
    const hit = ONE.exec(part)
    if (!hit) return part
    return (
      <a key={index} href={hit[2]} className="link-line text-ink underline decoration-line-strong decoration-1 underline-offset-4">
        {hit[1]}
      </a>
    )
  })
  return <>{nodes}</>
}
