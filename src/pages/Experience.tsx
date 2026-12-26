import { Accomplishments, Credentials } from './experience/Credentials'
import { ExperienceHero } from './experience/ExperienceHero'
import { Roadmap } from './experience/Roadmap'
import { Timeline } from './experience/Timeline'
import { KeyStage } from './stages'

export function Experience() {
  return (
    <>
      <ExperienceHero />
      <KeyStage />
      <Timeline />
      <Roadmap />
      <Accomplishments />
      <Credentials />
    </>
  )
}
