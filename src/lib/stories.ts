import { SCENARIOS } from '../lab/homelab-model.js'

export type Story = { id: string; title: string; summary: string; kind: string; severity: string }

/** The ten repair stories that play out in the room. Single source: the lab model. */
export const stories: readonly Story[] = SCENARIOS
export const storyHref = (id: string) => `index.html?story=${encodeURIComponent(id)}`
