import { useEffect } from 'react'
import stage from './stage.html?raw'
import './homelab.css'

/** The illustrated home lab. The markup is the engine's own DOM; React renders it once and then
 *  leaves it alone, and the engine (plain ES modules, canvas + sprite atlas) takes over. */
export function Hero() {
  useEffect(() => {
    import('./homelab.js').catch((error) => console.error('The room failed to start', error))
  }, [])
  return <div dangerouslySetInnerHTML={{ __html: stage }} suppressHydrationWarning />
}
