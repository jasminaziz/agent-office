import type { AgentView } from '../types'

// Which rooms start open on a phone (build-plan.md v7). The decision is taken
// once, at the first live answer: a room with a desk working then starts open,
// so a ringed desk is never hidden; every other room, and the breakout space
// (nobody in it is working, by the round 3 rule), starts closed. A link that
// names a room (#room-solo) opens that room too. The result is a set of room
// ids in the order the rooms were given.
export function roomsOpenAtStart(roomIds: string[], agents: AgentView[], hash: string): Set<string> {
  const linked = roomFromHash(hash)
  const open = new Set<string>()
  for (const id of roomIds) {
    if (agents.some(a => a.room === id && a.status === 'running') || id === linked) open.add(id)
  }
  return open
}

// '#room-gov' names the Governance office; anything else names no room.
export function roomFromHash(hash: string): string | null {
  const m = /^#room-([a-z]+)$/.exec(hash)
  return m ? m[1] : null
}
