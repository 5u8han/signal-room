import { Hero } from '@/lab/Hero'
import { About } from './home/About'
import { Climb } from './home/Climb'
import { Facts } from './home/Facts'
import { Lab } from './home/Lab'
import { Moments } from './home/Moments'
import { Roles } from './home/Roles'

/** The home lab hero, then one compact page: who I am and where I have worked on the left, how I got here and the lab on the
 *  right, a few moments underneath. Everything below the hero is meant to be read in about thirty seconds. */
export function Home() {
  return (
    <>
      <Hero />
      <div className="container-x home-flow">
        <Facts />
        <div className="home-cols">
          <div className="home-col">
            <About />
            <Roles />
          </div>
          <div className="home-col">
            <Climb />
            <Lab />
          </div>
        </div>
        <Moments />
      </div>
    </>
  )
}
