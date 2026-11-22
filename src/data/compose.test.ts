import { test } from 'node:test'
import assert from 'node:assert/strict'
import { composeAgents, composeTasks, modelLabel, scheduleSummary, countGates } from './compose.ts'
import type { AgentConfig, ScheduledTask } from '../types.ts'

const cfg: AgentConfig[] = [{ id: 'site-gates', name: 'Launch gatekeeper', room: 'site', says: 's', does: 'd', proven: 'in-service', note: '' }]
const roster = { generatedAt: '2026-11-02T00:00:00Z', agents: { 'site-gates': { model: 'sonnet', modified: '2026-11-01' } } }
const now = new Date('2026-11-02T12:00:00Z')

test('a fresh running row lights the desk with its surface', () => {
  const rows = [{ agent_id: 'site-gates', status: 'running', last_active: '2026-11-02T11:58:00Z', source: 'terminal' }]
  const [a] = composeAgents(cfg, roster, rows, now)
  assert.equal(a.status, 'running')
  assert.equal(a.source, 'terminal')
  assert.equal(a.model, 'Sonnet')
  assert.equal(a.installed, true)
})

test('a label a row still carries is never surfaced', () => {
  const rows = [{ agent_id: 'site-gates', status: 'running', current_task: 'Some Client', last_active: '2026-11-02T11:58:00Z', source: 'terminal' }]
  const [a] = composeAgents(cfg, roster, rows, now)
  assert.equal(JSON.stringify(a).includes('Some Client'), false)
})

test('a running row older than ten minutes reads idle', () => {
  const rows = [{ agent_id: 'site-gates', status: 'running', last_active: '2026-11-02T11:40:00Z', source: 'terminal' }]
  assert.equal(composeAgents(cfg, roster, rows, now)[0].status, 'idle')
})

test('Build Partner keeps running for thirty minutes', () => {
  const bp: AgentConfig[] = [{ id: 'site-build-partner', name: 'Build partner', room: 'site', says: '', does: '', proven: 'in-service', note: '' }]
  const rows = [{ agent_id: 'site-build-partner', status: 'running', last_active: '2026-11-02T11:40:00Z', source: 'bridge' }]
  assert.equal(composeAgents(bp, roster, rows, now)[0].status, 'running')
})

test('an unknown source is dropped', () => {
  const rows = [{ agent_id: 'site-gates', status: 'running', last_active: '2026-11-02T11:59:00Z', source: 'weird' }]
  assert.equal(composeAgents(cfg, roster, rows, now)[0].source, 'unknown')
})

test('an agent missing from the roster is not installed', () => {
  const [a] = composeAgents(cfg, { generatedAt: '', agents: {} }, [], now)
  assert.equal(a.installed, false)
  assert.equal(a.model, null)
})

test('model labels', () => {
  assert.equal(modelLabel('sonnet'), 'Sonnet')
  assert.equal(modelLabel('opus'), 'Opus')
  assert.equal(modelLabel('inherit'), 'Session model')
  assert.equal(modelLabel('claude-opus-5-5'), 'Opus 5.5')
})

test('a task gets its next run from the cron and its last run from the row', () => {
  const task: ScheduledTask = { id: 't1', slug: 'x', name: 'X', cadence: 'Daily', cron: '0 8 * * 1-5' }
  const rows = [{ task_id: 't1', enabled: true, last_fired_at: '2026-11-02T08:05:00Z', last_finished_at: '2026-11-02T08:06:00Z', last_status: 'ROUTINE_RUN_STATUS_SUCCEEDED', next_run_at: null, updated_at: '2026-11-02T09:00:00Z' }]
  const [t] = composeTasks([task], rows, now)
  assert.equal(t.lastStatus, 'succeeded')
  assert.equal(t.nextRun, '2026-11-03T08:00:00.000Z')
  assert.equal(t.stale, false)
})

test('a schedule row older than 36 hours is stale, and no row is stale too', () => {
  const task: ScheduledTask = { id: 't1', slug: 'x', name: 'X', cadence: 'Daily', cron: '0 8 * * *' }
  const rows = [{ task_id: 't1', enabled: true, last_fired_at: null, last_finished_at: null, last_status: null, next_run_at: null, updated_at: '2026-10-30T09:00:00Z' }]
  assert.equal(composeTasks([task], rows, now)[0].stale, true)
  assert.equal(composeTasks([task], [], now)[0].stale, true)
  assert.equal(composeTasks([task], [], now)[0].lastStatus, undefined)
})

test('a failed status reads failed', () => {
  const task: ScheduledTask = { id: 't1', slug: 'x', name: 'X', cadence: 'Daily', cron: '0 8 * * *' }
  const rows = [{ task_id: 't1', enabled: true, last_fired_at: '2026-11-02T08:05:00Z', last_finished_at: null, last_status: 'ROUTINE_RUN_STATUS_FAILED', next_run_at: null, updated_at: '2026-11-02T09:00:00Z' }]
  assert.equal(composeTasks([task], rows, now)[0].lastStatus, 'failed')
})

// The header's timer line (deck S10): "{n} jobs run on a schedule · last ran {time} ago".
test('the schedule summary counts the listed tasks and takes the latest run', () => {
  const tasks: ScheduledTask[] = [
    { id: 'trig_a', slug: 'a', name: 'A', cadence: 'daily', cron: '0 8 * * *' },
    { id: 'trig_b', slug: 'b', name: 'B', cadence: 'daily', cron: '0 9 * * *' },
  ]
  const rows = [
    { task_id: 'trig_a', enabled: true, last_fired_at: '2026-11-02T08:00:00Z', last_finished_at: null, last_status: 'SUCCEEDED', next_run_at: null, updated_at: '2026-11-02T11:00:00Z' },
    { task_id: 'trig_b', enabled: true, last_fired_at: '2026-11-02T09:00:00Z', last_finished_at: null, last_status: 'SUCCEEDED', next_run_at: null, updated_at: '2026-11-02T11:00:00Z' },
  ]
  const summary = scheduleSummary(composeTasks(tasks, rows, now))
  assert.equal(summary.count, 2)
  assert.equal(summary.lastRan, '2026-11-02T09:00:00Z')
})

test('the schedule summary has no last run when no row has fired', () => {
  const tasks: ScheduledTask[] = [{ id: 'trig_a', slug: 'a', name: 'A', cadence: 'daily', cron: '0 8 * * *' }]
  const summary = scheduleSummary(composeTasks(tasks, [], now))
  assert.equal(summary.count, 1)
  assert.equal(summary.lastRan, null)
})

// The gate count (deck S15): four readers sharing a group are one gate.
test('agents sharing a gate group count as one gate', () => {
  const base = { room: 'site', says: 's', busy: 'b', does: 'd', proven: 'in-service' as const, note: '', model: 'Sonnet', installed: true, status: 'idle' as const }
  const agents = [
    { ...base, id: 'site-gates', name: 'Launch gatekeeper', gate: 'g' },
    { ...base, id: 'site-reviewer', name: 'Debugger' },
    { ...base, id: 'lastlook-strategist', name: 'Strategist', gate: 'g', gateGroup: 'lastlook' },
    { ...base, id: 'lastlook-sceptic', name: 'Sceptic', gate: 'g', gateGroup: 'lastlook' },
    { ...base, id: 'not-installed', name: 'Ghost', gate: 'g', installed: false },
  ]
  assert.equal(countGates(agents), 2)
})
