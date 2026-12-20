// Single data provider. Components import from here only.
import office from './office.ts'
import { roster } from './roster.ts'

export { office, roster }
export { composeAgents, composeTasks, composeLounge, modelLabel, scheduleSummary, countGates } from './compose.ts'
export { nextRun } from './cron.ts'
export { roomsOpenAtStart, roomFromHash } from './disclosure.ts'

export const roomById = Object.fromEntries(office.rooms.map(r => [r.id, r]))
export const agentById = Object.fromEntries(office.agents.map(a => [a.id, a]))
