import type {
  AgentConfig, AgentRow, AgentView, Lounge, Roster, ScheduleRow, ScheduledTask, Source, TaskView, RunResult,
} from '../types'
import { nextRun } from './cron.ts'

// Merges the config, the generated roster and the live rows into what the
// components render. Anything the config does not know is dropped here, so the
// page can never show a label it was not told about.

const SUBAGENT_TTL_MS = 10 * 60 * 1000
const BUILD_PARTNER_TTL_MS = 30 * 60 * 1000
const SCHEDULE_STALE_MS = 36 * 60 * 60 * 1000
const LOUNGE_WINDOW_MS = 24 * 60 * 60 * 1000

const SOURCES: Source[] = ['terminal', 'desktop', 'bridge', 'cowork', 'scheduled']

export function modelLabel(model: string | null | undefined): string | null {
  if (!model) return null
  const m = model.toLowerCase()
  if (m === 'inherit') return 'Session model'
  const family = ['opus', 'sonnet', 'haiku', 'fable', 'mythos'].find(f => m.includes(f))
  const version = m.match(/(\d)-(\d)(?!\d)/)
  if (family) {
    const name = family[0].toUpperCase() + family.slice(1)
    return version ? `${name} ${version[1]}.${version[2]}` : name
  }
  return model[0].toUpperCase() + model.slice(1)
}

export function composeAgents(agents: AgentConfig[], roster: Roster, rows: AgentRow[], now: Date): AgentView[] {
  const byId = new Map(rows.map(r => [r.agent_id, r]))
  return agents.map(agent => {
    const entry = roster.agents[agent.id]
    const row = byId.get(agent.id)
    const base: AgentView = {
      ...agent,
      model: modelLabel(entry?.model),
      installed: Boolean(entry),
      status: 'idle',
    }
    if (!row) return base
    const ttl = agent.id === 'site-build-partner' ? BUILD_PARTNER_TTL_MS : SUBAGENT_TTL_MS
    const age = now.getTime() - new Date(row.last_active).getTime()
    const fresh = age >= 0 && age < ttl
    const source: Source = SOURCES.includes(row.source as Source) ? (row.source as Source) : 'unknown'
    if (row.status === 'running' && fresh) {
      return { ...base, status: 'running', source, lastActive: row.last_active }
    }
    return { ...base, status: row.status === 'error' ? 'error' : 'idle', lastActive: row.last_active }
  })
}

// The breakout space, from the same views as the desks (round 3 review, ruled
// 3 November 2026: an agent shown working is at its desk and nowhere else).
// Everyone whose desk is not working and whose last signal is inside the last
// 24 hours is in the room, newest first. At the water cooler: the newest of
// them and everyone whose last signal is within ten minutes of it, when that
// is two or more (they finished together and are comparing notes). On the
// sofas: the rest. An agent with no row, or working now, is not in the room.
const COOLER_WINDOW_MS = 10 * 60 * 1000

export function composeLounge(agents: AgentView[], now: Date): Lounge {
  const resting = agents
    .filter(a => a.status !== 'running' && a.lastActive)
    .filter(a => {
      const age = now.getTime() - new Date(a.lastActive!).getTime()
      return age >= 0 && age < LOUNGE_WINDOW_MS
    })
    .sort((a, b) => (a.lastActive! > b.lastActive! ? -1 : 1))
  const newest = resting[0]
  const together = newest
    ? resting.filter(a => new Date(newest.lastActive!).getTime() - new Date(a.lastActive!).getTime() < COOLER_WINDOW_MS)
    : []
  const cooler = together.length >= 2 ? together : []
  const sofas = resting.filter(a => !cooler.includes(a))
  return { cooler, sofas }
}

function result(status: string | null): RunResult | undefined {
  if (!status) return undefined
  if (/SUCCEEDED/i.test(status)) return 'succeeded'
  if (/FAIL|ERROR|CANCEL/i.test(status)) return 'failed'
  return 'unknown'
}

export function composeTasks(tasks: ScheduledTask[], rows: ScheduleRow[], now: Date): TaskView[] {
  const byId = new Map(rows.map(r => [r.task_id, r]))
  return tasks.map(task => {
    const row = byId.get(task.id)
    const computed = nextRun(task.cron, now)?.toISOString() ?? null
    const stale = !row || now.getTime() - new Date(row.updated_at).getTime() > SCHEDULE_STALE_MS
    return {
      ...task,
      lastFired: row?.last_fired_at ?? undefined,
      lastFinished: row?.last_finished_at ?? undefined,
      lastStatus: result(row?.last_status ?? null),
      // The registry's own next run wins when the pulse is fresh; the cron otherwise.
      nextRun: !stale && row?.next_run_at ? row.next_run_at : computed,
      stale,
      checkedAt: row?.updated_at,
    }
  })
}

// The header's timer line (deck S10): how many listed jobs run on a schedule,
// and the latest run any of their live rows reports. No row, no time.
export function scheduleSummary(tasks: TaskView[]): { count: number; lastRan: string | null } {
  const fired = tasks.map(t => t.lastFired).filter((f): f is string => Boolean(f)).sort()
  return { count: tasks.length, lastRan: fired.length ? fired[fired.length - 1] : null }
}

// The header's gate count (deck S15): installed agents with a gate line, where
// agents sharing a gateGroup count as one gate (the four last-look readers).
export function countGates(agents: AgentView[]): number {
  const keys = new Set(agents.filter(a => a.installed && a.gate).map(a => a.gateGroup ?? a.id))
  return keys.size
}
