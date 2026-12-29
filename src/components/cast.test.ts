import { test } from 'node:test'
import assert from 'node:assert/strict'
import office from '../data/office.ts'
import { deskSvg, faceSvg, lookFor, sitSvg, standSvg } from './cast.ts'

// The characters (build-plan.md v20): every agent is drawn from the parts named
// in office.ts, and an agent with none, or in a room the drawing does not know,
// still arrives finished.
const colourOf = (room: string) => office.rooms.find(r => r.id === room)?.colour ?? 'cobalt'
const HEX = /#[0-9a-f]{3,8}\b/i

test('every agent in office.ts draws in every state, with no colour value and nothing undefined', () => {
  for (const a of office.agents) {
    for (const state of ['work', 'away', 'quiet'] as const) {
      const svg = deskSvg(a, colourOf(a.room), state)
      assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), `${a.id} ${state}`)
      assert.ok(!svg.includes('undefined') && !svg.includes('NaN'), `${a.id} ${state} has a hole`)
      assert.ok(!HEX.test(svg), `${a.id} ${state} carries a colour value`)
    }
    assert.ok(!HEX.test(faceSvg(a, colourOf(a.room)) + standSvg(a, colourOf(a.room), true) + sitSvg(a, colourOf(a.room), false, true)))
  }
})

test('every part named in office.ts is one the drawing knows', () => {
  for (const a of office.agents) {
    assert.ok(a.look, `${a.id} names its parts`)
    const drawn = lookFor(a)
    assert.deepEqual({ eyes: drawn.eyes, wears: drawn.wears, jumper: drawn.jumper, prop: drawn.prop },
      { eyes: a.look!.eyes, wears: a.look!.wears, jumper: a.look!.jumper, prop: a.look!.prop }, a.id)
  }
})

test('within a room, no two agents share every part (design audit rule 1)', () => {
  for (const room of office.rooms) {
    const seen = new Set<string>()
    for (const a of office.agents.filter(x => x.room === room.id)) {
      const l = lookFor(a)
      const key = [l.eyes, l.wears, l.jumper, l.prop].join('/')
      assert.ok(!seen.has(key), `${a.id} looks like someone else in ${room.name}`)
      seen.add(key)
    }
  }
})

test('a made-up 29th agent with no parts chosen, in a room nobody has drawn, arrives finished', () => {
  const newcomer = { id: 'made-up-29th-agent', room: 'attic' }
  const look = lookFor(newcomer)
  assert.ok(look.eyes && look.eyes !== 'none' && look.wears && look.jumper && look.prop)
  for (const state of ['work', 'away', 'quiet'] as const) {
    const svg = deskSvg(newcomer, colourOf(newcomer.room), state)
    assert.ok(!svg.includes('undefined') && !svg.includes('NaN'), state)
    if (state !== 'away') assert.ok(svg.includes('<circle r="28"'), `${state} has a head`)
    assert.ok(svg.includes('var(--cobalt)'), `${state} falls back to a known colour`)
  }
  assert.deepEqual(lookFor(newcomer), look, 'the same id always gets the same character')
})

test('a drawing is the same string every time, so a re-render replaces nothing on the page', () => {
  const a = office.agents[0]
  assert.equal(deskSvg(a, colourOf(a.room), 'work'), deskSvg(a, colourOf(a.room), 'work'))
  assert.notEqual(deskSvg(a, colourOf(a.room), 'quiet', 'desk'), deskSvg(a, colourOf(a.room), 'quiet', 'card'), 'the card names its own clip path')
})
