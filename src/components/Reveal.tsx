import type { ReactNode } from 'react'
import * as m from 'motion/react-m'

type Props = {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
  blur?: number
  once?: boolean
}

/** Fade, lift and un-blur a block as it scrolls into view. Static markup is visible without JS
 *  (see the [data-reveal] rules in main.css) and for visitors who asked for less motion. */
export function Reveal({ children, className, delay = 0, y = 26, blur = 8, once = true }: Props) {
  return (
    <m.div
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y, filter: `blur(${blur}px)` }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </m.div>
  )
}

type StaggerProps = { children: ReactNode; className?: string; gap?: number; delay?: number; as?: 'div' | 'ul' | 'ol' }

const parent = (gap: number, delay: number) => ({
  hide: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
})
export const item = {
  hide: { opacity: 0, y: 22, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const } },
}

/** Children written as <m.div variants={item}> arrive one after another. */
export function Stagger({ children, className, gap = 0.07, delay = 0, as = 'div' }: StaggerProps) {
  const props = {
    className,
    'data-reveal': '',
    initial: 'hide',
    whileInView: 'show',
    viewport: { once: true, margin: '0px 0px -10% 0px' },
    variants: parent(gap, delay),
  }
  if (as === 'ul') return <m.ul {...props}>{children}</m.ul>
  if (as === 'ol') return <m.ol {...props}>{children}</m.ol>
  return <m.div {...props}>{children}</m.div>
}
