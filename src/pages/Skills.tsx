import { LabIntro } from './skills/LabIntro'
import { Projects } from './skills/Projects'
import { Skillboard } from './skills/Skillboard'
import { SkillsHero } from './skills/SkillsHero'
import { Stories } from './skills/Stories'
import { SledStage } from './stages'

export function Skills() {
  return (
    <>
      <SkillsHero />
      <SledStage />
      <Skillboard />
      <LabIntro />
      <Projects />
      <Stories />
    </>
  )
}
