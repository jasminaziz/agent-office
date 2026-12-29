import { useEffect, useState } from 'react'
import type { AgentView, LiveState, Lounge, TaskView } from '../types'
import { office, roster, composeAgents, composeTasks, composeLounge } from './index'
import { fetchAgentRows, fetchScheduleRows } from './sample'

const POLL_MS = 60 * 1000

export type DashboardData = {
  agents: AgentView[]
  tasks: TaskView[]
  lounge: Lounge
  live: LiveState
  checkedAt: Date | null
}

// First paint from the config (every desk idle, nobody in the breakout space,
// the schedule from its crons), then the live rows every minute and on tab
// focus. A failed fetch is shown, never swallowed: the live label says "Live
// state unavailable", and the rows of any earlier answer are cleared, so no
// desk stays lit and nobody stays on a break on rows the page can no longer
// see (build-plan.md v20).
export function useDashboardData(): DashboardData {
  const [data, setData] = useState<DashboardData>(() => {
    const now = new Date()
    const agents = composeAgents(office.agents, roster, [], now)
    return {
      agents,
      tasks: composeTasks(office.schedule, [], now),
      lounge: composeLounge(agents, now),
      live: 'loading',
      checkedAt: null,
    }
  })

  useEffect(() => {
    let cancelled = false
    // The minute's poll and a return to the tab can overlap; only the latest
    // one to start may write, so an older answer never lands over a newer one.
    let latest = 0

    async function refresh() {
      const mine = ++latest
      const now = new Date()
      // The two tables are fetched independently: the desks stay live even if
      // the schedule pulse has never run, and the rota keeps its crons either way.
      const [agents, schedule] = await Promise.allSettled([fetchAgentRows(), fetchScheduleRows()])
      if (cancelled || mine !== latest) return
      const scheduleRows = schedule.status === 'fulfilled' ? schedule.value : []
      if (agents.status === 'fulfilled') {
        const views = composeAgents(office.agents, roster, agents.value, now)
        setData({
          agents: views,
          tasks: composeTasks(office.schedule, scheduleRows, now),
          lounge: composeLounge(views, now),
          live: 'sample',
          checkedAt: now,
        })
      } else {
        const views = composeAgents(office.agents, roster, [], now)
        setData({
          agents: views,
          tasks: composeTasks(office.schedule, scheduleRows, now),
          lounge: composeLounge(views, now),
          live: 'unavailable',
          checkedAt: now,
        })
      }
    }

    refresh()
    const interval = setInterval(refresh, POLL_MS)
    const onVisible = () => { if (document.visibilityState === 'visible') refresh() }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  return data
}
