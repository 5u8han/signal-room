import { LazyMotion, MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'

const features = () => import('./features').then((mod) => mod.default)

/** One place to set the motion rules for the whole site:
 *  - features load lazily (strict: only the light `m` components are allowed)
 *  - motion is always on; the only thing that quietens it is the visitor's own system setting ("reduce motion")
 *  - springs are the default feel */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={features} strict>
      <MotionConfig reducedMotion="user" transition={{ type: 'spring', stiffness: 380, damping: 34, mass: 0.9 }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  )
}
