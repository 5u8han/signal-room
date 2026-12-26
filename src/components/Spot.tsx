import type { ComponentPropsWithoutRef, PointerEvent } from 'react'

export function follow(event: PointerEvent<HTMLElement>) {
  const el = event.currentTarget
  const box = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${event.clientX - box.left}px`)
  el.style.setProperty('--my', `${event.clientY - box.top}px`)
}

type BoxProps = ComponentPropsWithoutRef<'div'> & { as?: 'div' | 'article' | 'li' | 'section' }

/** A glass card with a light that follows the pointer. The glow is CSS; only two variables change. */
export function Spot({ as: Tag = 'div', className = '', children, ...rest }: BoxProps) {
  return (
    <Tag className={`card spot ${className}`} onPointerMove={follow} {...(rest as object)}>
      {children}
    </Tag>
  )
}

export function SpotLink({ className = '', children, ...rest }: ComponentPropsWithoutRef<'a'>) {
  return (
    <a className={`card spot block ${className}`} onPointerMove={follow} {...rest}>
      {children}
    </a>
  )
}
