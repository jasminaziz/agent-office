import { test } from 'node:test'
import assert from 'node:assert/strict'
import { roomsOpenAtStart, roomFromHash } from './disclosure.ts'
import type { AgentView } from '../types.ts'

const rooms = ['site', 'rescue', 'gov', 'brand', 'panel', 'solo', 'lounge']

function view(id: string, room: string, status: AgentView['status']): AgentView {
  return { id, name: id, room, says: 's', does: 'd', proven: 'in-service', note: '', model: 'Sonnet', installed: true, status }
}

test('a room with a desk working starts open; a quiet room starts closed', () => {
  const agents = [view('a', 'site', 'running'), view('b', 'site', 'idle'), view('c', 'gov', 'idle')]
  const open = roomsOpenAtStart(rooms, agents, '')
  assert.deepEqual([...open], ['site'])
})

test('nobody working means every room starts closed, the breakout space too', () => {
  const agents = [view('a', 'site', 'idle'), view('c', 'gov', 'error')]
  assert.deepEqual([...roomsOpenAtStart(rooms, agents, '')], [])
})

test('the breakout space stays closed while desks elsewhere are working', () => {
  const agents = [view('a', 'site', 'running'), view('b', 'panel', 'running')]
  const open = roomsOpenAtStart(rooms, agents, '')
  assert.equal(open.has('lounge'), false)
  assert.deepEqual([...open], ['site', 'panel'])
})

test('a link to a room opens it as well', () => {
  const agents = [view('a', 'site', 'running')]
  assert.deepEqual([...roomsOpenAtStart(rooms, agents, '#room-solo')], ['site', 'solo'])
  assert.deepEqual([...roomsOpenAtStart(rooms, [], '#room-lounge')], ['lounge'])
})

test('a hash that names no room opens nothing', () => {
  assert.deepEqual([...roomsOpenAtStart(rooms, [], '#room-kitchen')], [])
  assert.deepEqual([...roomsOpenAtStart(rooms, [], '#site')], [])
  assert.equal(roomFromHash('#room-gov'), 'gov')
  assert.equal(roomFromHash('#floor-h'), null)
  assert.equal(roomFromHash(''), null)
})
