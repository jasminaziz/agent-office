import { test } from 'node:test'
import assert from 'node:assert/strict'
import { composeLounge } from './compose.ts'
import type { AgentView } from '../types.ts'

const now = new Date('2026-11-02T12:00:00Z')

function view(id: string, status: AgentView['status'], lastActive?: string): AgentView {
  return { id, name: id, room: 'site', says: 's', does: 'd', proven: 'in-service', note: '', model: 'Sonnet', installed: true, status, lastActive }
}

test('two agents who finished within ten minutes of each other stand at the water cooler', () => {
  const agents = [view('a', 'idle', '2026-11-02T11:58:00Z'), view('b', 'idle', '2026-11-02T11:50:00Z'), view('c', 'idle')]
  const { cooler, sofas } = composeLounge(agents, now)
  assert.deepEqual(cooler.map(a => a.id), ['a', 'b'])
  assert.deepEqual(sofas, [])
})

test('a working agent is at its desk and nowhere in the breakout space', () => {
  const agents = [view('a', 'running', '2026-11-02T11:58:00Z'), view('b', 'running', '2026-11-02T11:59:00Z'), view('c', 'idle', '2026-11-02T11:57:00Z')]
  const { cooler, sofas } = composeLounge(agents, now)
  assert.deepEqual(cooler, [])
  assert.deepEqual(sofas.map(a => a.id), ['c'])
})

test('one agent finishing alone is not at the cooler; it sits on a sofa', () => {
  const agents = [view('a', 'idle', '2026-11-02T11:58:00Z'), view('b', 'idle', '2026-11-02T10:00:00Z')]
  const { cooler, sofas } = composeLounge(agents, now)
  assert.deepEqual(cooler, [])
  assert.deepEqual(sofas.map(a => a.id), ['a', 'b'])
})

test('the cooler group is the newest signal and everyone within ten minutes of it; earlier finishers sit', () => {
  const agents = [view('old', 'idle', '2026-11-02T09:00:00Z'), view('a', 'idle', '2026-11-02T11:55:00Z'), view('b', 'idle', '2026-11-02T11:48:00Z'), view('c', 'idle', '2026-11-02T11:40:00Z')]
  const { cooler, sofas } = composeLounge(agents, now)
  assert.deepEqual(cooler.map(a => a.id), ['a', 'b'])
  assert.deepEqual(sofas.map(a => a.id), ['c', 'old'])
})

test('an agent whose last signal is two hours old sits on a sofa', () => {
  const agents = [view('a', 'idle', '2026-11-02T10:00:00Z')]
  assert.deepEqual(composeLounge(agents, now).sofas.map(a => a.id), ['a'])
})

test('an agent whose last signal is twenty-five hours old is not in the room', () => {
  const agents = [view('a', 'idle', '2026-11-01T11:00:00Z')]
  assert.deepEqual(composeLounge(agents, now).sofas, [])
})

test('an agent with no row is not in the room', () => {
  assert.deepEqual(composeLounge([view('a', 'idle')], now).sofas, [])
})

test('sofas are newest first', () => {
  const agents = [view('old', 'idle', '2026-11-02T06:00:00Z'), view('new', 'idle', '2026-11-02T11:00:00Z')]
  assert.deepEqual(composeLounge(agents, now).sofas.map(a => a.id), ['new', 'old'])
})

test('an agent that ended in an error is in the room like any other finisher', () => {
  const agents = [view('a', 'error', '2026-11-02T11:58:00Z'), view('b', 'idle', '2026-11-02T11:57:00Z')]
  assert.deepEqual(composeLounge(agents, now).cooler.map(a => a.id), ['a', 'b'])
})
