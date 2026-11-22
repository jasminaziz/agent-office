import type { AgentRow, ScheduleRow } from '../types'
import office from './office.ts'

// The public demo has no live connection. The real Agent Office reads two
// read-only tables every minute; this copy makes up rows instead, so the floor
// moves the way the real one does. Nothing here is a real run.
// Each minute two or three desks are working and the rest were last seen
// at some point in the past day.

function pick(seed: number, n: number): number {
  const x = Math.sin(seed) * 10000
  return Math.floor((x - Math.floor(x)) * n)
}

export async function fetchAgentRows(): Promise<AgentRow[]> {
  const now = Date.now()
  const minute = Math.floor(now / 60000)
  const ids = office.agents.map(a => a.id)
  const working = new Set<string>()
  const count = 2 + pick(minute, 2)
  for (let i = 0; working.size < count && i < 20; i++) working.add(ids[pick(minute * 31 + i, ids.length)])
  return ids.map((id, i) => {
    const busy = working.has(id)
    const ago = busy ? 0 : (5 + pick(minute + i * 7, 24 * 60)) * 60000
    return {
      agent_id: id,
      status: busy ? 'running' : 'idle',
      last_active: new Date(now - ago).toISOString(),
      source: busy ? 'terminal' : null,
    }
  })
}

// No schedule rows: the rota shows the next runs worked out from each cron.
export async function fetchScheduleRows(): Promise<ScheduleRow[]> {
  return []
}
