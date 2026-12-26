import { ScrollSprite } from '@/components/ScrollSprite'
import { site } from '@/lib/content'
import type { Pt } from '@/lib/sprite-engine'

const { stages } = site

// Each path is a chain of cubic beziers in 0..1 of the stage, kept in the upper part so the captions have the lower third.
const keyWide: Pt[] = [[-0.08, 0.14], [0.06, 0], [0.16, 0.46], [0.3, 0.4], [0.44, 0.34], [0.46, 0.12], [0.56, 0.16], [0.66, 0.2], [0.7, 0.44], [0.78, 0.4]]
const keyTall: Pt[] = [[0.5, 0.06], [0.95, 0.1], [0.05, 0.22], [0.5, 0.27], [0.95, 0.32], [0.3, 0.4], [0.5, 0.36]]
const sledWide: Pt[] = [[1.18, 0.34], [0.98, 0.18], [0.84, 0.46], [0.68, 0.36], [0.56, 0.28], [0.48, 0.4], [0.42, 0.34]]
const sledTall: Pt[] = [[1.25, 0.3], [0.95, 0.12], [0.75, 0.42], [0.55, 0.3], [0.45, 0.2], [0.4, 0.36], [0.5, 0.3]]

/** Experience: a security key spins down the page, leaving afterimages of itself in lamp light. */
export function KeyStage() {
  const s = stages.experience
  return <ScrollSprite id={s.id} sprite="key" trail="echo" eyebrow={s.eyebrow} title={s.title} word={s.word} beats={s.beats} wide={keyWide} tall={keyTall} turns={4} size={0.15} sizeTall={0.4} follow={0} dock="reader" />
}

/** Skills and Lab: a server sled slides into frame and squares up, throwing sparks and light streaks. */
export function SledStage() {
  const s = stages.skills
  return <ScrollSprite id={s.id} sprite="sled" trail="streak" eyebrow={s.eyebrow} title={s.title} word={s.word} beats={s.beats} wide={sledWide} tall={sledTall} turns={1} size={0.36} sizeTall={0.82} follow={0} dock="rack" />
}
