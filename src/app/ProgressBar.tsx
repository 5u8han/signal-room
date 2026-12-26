import { useScroll, useSpring } from 'motion/react'
import * as m from 'motion/react-m'

/** A hairline across the top that fills as you read, smoothed by a spring. */
export function ProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  return <m.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-accent" style={{ scaleX }} />
}
