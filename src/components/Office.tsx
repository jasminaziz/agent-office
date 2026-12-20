import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { AgentView, Layout, Lounge as LoungeView, Room } from '../types'
import { office, roomFromHash, roomsOpenAtStart } from '../data'
import { Desk } from './Desk'
import { Lounge } from './Lounge'
import { Prop } from './Props'
import { RoomHead } from './RoomHead'

type Props = {
  agents: AgentView[]
  lounge: LoungeView
  selected: string | null
  paused: boolean       // the key's pause control (S16): no cycling while it is pressed
  phone: boolean        // under 760px each room collapses from its header (build-plan.md v7)
  settled: boolean      // the live tables have answered once: the rooms' start state is decided then (a failed answer decides nothing, site-gates PN-1)
  onSelect: (id: string, opener: HTMLElement) => void
}

const SPEAK_MS = 4000

// One working bubble is open at a time (S12), cycling between the working
// agents every few seconds, held while a working desk is hovered or focused,
// and still while motion is paused (the key's control, which starts paused
// under the system's reduced-motion setting): hover or focus a desk to read it.
function useSpeaker(working: string[], paused: boolean): string | null {
  const [i, setI] = useState(0)
  const [held, setHeld] = useState(false)
  const key = working.join(',')
  useEffect(() => { setI(0) }, [key])
  useEffect(() => {
    if (working.length < 2 || held || paused) return
    const t = setInterval(() => setI(n => (n + 1) % working.length), SPEAK_MS)
    return () => clearInterval(t)
  }, [key, working.length, held, paused])
  useEffect(() => {
    const over = (e: Event) => setHeld(Boolean((e.target as HTMLElement).closest?.('.desk.working')))
    const out = (e: Event) => { if ((e.target as HTMLElement).closest?.('.desk.working')) setHeld(false) }
    document.addEventListener('mouseover', over)
    document.addEventListener('focusin', over)
    document.addEventListener('mouseout', out)
    document.addEventListener('focusout', out)
    return () => {
      document.removeEventListener('mouseover', over)
      document.removeEventListener('focusin', over)
      document.removeEventListener('mouseout', out)
      document.removeEventListener('focusout', out)
    }
  }, [])
  return working.length ? working[i % working.length] : null
}

// Rooms laid out as offices (S18, reflowed in round 3). A desk facing up has
// its desk above its head (the character faces away); facing down, the head is
// above the desk and the plate above the head. A pod is four desks pushed
// together, two by two, so the far pair faces down and the near pair up; the
// table is the same with a drawn disc between the desks, so everyone faces it;
// a bench is one row facing up; solo is one desk.
function clusters(layout: Layout, members: AgentView[]): AgentView[][] {
  if (layout !== 'pods') return [members]
  const out: AgentView[][] = []
  for (let i = 0; i < members.length; i += 4) out.push(members.slice(i, i + 4))
  return out
}

function facing(layout: Layout, i: number, perRow: number): 'up' | 'down' {
  if (layout === 'solo' || layout === 'benches') return 'up'
  return i < perRow ? 'down' : 'up'
}

type SceneProps = {
  room: Room
  members: AgentView[]
  selected: string | null
  speaker: string | null
  bodyId: string        // what the room's header controls on a phone
  collapsed: boolean    // the scene is hidden: out of the layout, the tab order and the accessibility tree
  onSelect: (id: string, opener: HTMLElement) => void
}

// Each room's floor, drawn for its team (round 3): the clusters and the props
// that belong beside them. No prop is drawn twice in one room, and no plant
// more than twice on the whole floor (the counts are in build-plan.md v6).
function Scene({ room, members, selected, speaker, bodyId, collapsed, onSelect }: SceneProps) {
  const groups = clusters(room.layout, members)
  let index = 0
  const cluster = (group: AgentView[], g: number) => {
    const perRow = room.layout === 'benches' ? group.length : room.layout === 'solo' ? 1 : 2
    return (
      <div key={g} className={`cluster ${room.layout}`} style={{ ['--per-row' as string]: perRow }}>
        {group.map((a, i) => (
          <Desk
            key={a.id}
            agent={a}
            room={room}
            index={index++}
            selected={selected === a.id}
            speaking={speaker === a.id}
            facing={facing(room.layout, i, perRow)}
            object={room.id === 'solo' ? 'obj-lamp' : undefined}
            bubble={facing(room.layout, i, perRow) === 'up' && (room.layout === 'pods' || room.layout === 'table') ? 'above' : 'below'}
            onSelect={onSelect}
          />
        ))}
      </div>
    )
  }

  // No furniture between a room's head and its desks (build-plan.md v11, Jasmin's addendum): the desks sit straight under the description.
  switch (room.id) {
    case 'site':
      // The three pods in one row across the floor at 1200px and wider, wrapping centred below that; the gate pod first.
      return (
        <div className="desks stack-scene" id={bodyId} hidden={collapsed}>
          <div className="site-grid">
            {groups.map(cluster)}
          </div>
        </div>
      )
    case 'brand':
      // A bench of three with the drafting table at its end and the monstera.
      return (
        <div className="desks stack-scene" id={bodyId} hidden={collapsed}>
          <div className="floor-row">
            {groups.map(cluster)}
            <Prop kind="drafting" />
            <Prop kind="monstera" />
          </div>
        </div>
      )
    case 'panel':
      // The four round the larger table, the topiary in the corner beside it.
      return (
        <div className="desks stack-scene" id={bodyId} hidden={collapsed}>
          <div className="floor-row centred">
            {groups.map(cluster)}
            <Prop kind="topiary" className="corner-plant" />
          </div>
        </div>
      )
    case 'solo':
      // The Substack desk: the desk with its lamp on a rug, an armchair and a floor lamp below.
      return (
        <div className="desks stack-scene" id={bodyId} hidden={collapsed}>
          <div className="floor-row on-rug">
            <Prop kind="rug" />
            {groups.map(cluster)}
          </div>
          <div className="floor-row"><Prop kind="armchair" /><Prop kind="floorlamp" /></div>
        </div>
      )
    default:
      // Rescue bay and the Governance office: a pod each.
      return (
        <div className="desks stack-scene" id={bodyId} hidden={collapsed}>
          {groups.map(cluster)}
        </div>
      )
  }
}

// Which rooms are open on a phone (build-plan.md v7). The start state is
// decided once, at the first successful live answer (a failed first answer
// decides nothing, so a later success can still open a working room): a room
// with a desk working then starts open, so a ringed desk is never hidden, and
// every other room and the breakout space start closed. It is frozen there: a
// desk that starts or stops working later moves nothing under the reader (its
// nameplate dot comes on or goes off, as before). The reader's own taps, and a
// link to a room, are kept over the start state. At 761px and wider every room
// is open and there is no control, so none of this applies.
const ROOM_IDS = [...office.rooms.map(r => r.id), 'lounge']

function useOpenRooms(agents: AgentView[], settled: boolean) {
  const [starting, setStarting] = useState<Set<string> | null>(null)
  const [choice, setChoice] = useState<Record<string, boolean>>({})

  // Opening or closing moves nothing the reader is looking at: the element's top
  // is read before the change and the window scrolled by the difference after it.
  // Used by the taps below and by the start state, which can open a working room
  // above a room a link scrolled to.
  const held = useRef<{ el: HTMLElement; top: number } | null>(null)
  const hold = (el: HTMLElement | null) => { if (el) held.current = { el, top: el.getBoundingClientRect().top } }
  useLayoutEffect(() => {
    const h = held.current
    if (!h) return
    held.current = null
    const moved = h.el.getBoundingClientRect().top - h.top
    if (moved) window.scrollBy(0, moved)
  })

  useEffect(() => {
    if (!settled || starting) return
    const linked = roomFromHash(window.location.hash)
    if (linked) hold(document.getElementById(`room-${linked}`))
    setStarting(roomsOpenAtStart(ROOM_IDS, agents, window.location.hash))
  }, [settled, starting, agents])

  // A link to a room (#room-solo) opens it and brings it into view, on load and whenever the hash changes.
  useEffect(() => {
    const follow = () => {
      const id = roomFromHash(window.location.hash)
      if (!id) return
      setChoice(c => ({ ...c, [id]: true }))
      requestAnimationFrame(() => document.getElementById(`room-${id}`)?.scrollIntoView())
    }
    follow()
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [])

  const isOpen = useCallback((id: string) => choice[id] ?? starting?.has(id) ?? false, [choice, starting])

  const toggle = useCallback((id: string, el: HTMLElement) => {
    hold(el)
    setChoice(c => ({ ...c, [id]: !(c[id] ?? starting?.has(id) ?? false) }))
  }, [starting])

  return { isOpen, toggle }
}

export function Office({ agents, lounge, selected, paused, phone, settled, onSelect }: Props) {
  const speaker = useSpeaker(agents.filter(a => a.status === 'running').map(a => a.id), paused)
  const { isOpen, toggle } = useOpenRooms(agents, settled)
  const renderRoom = (room: Room) => {
    const members = agents.filter(a => a.room === room.id)
    const seated = members.filter(a => a.installed).length
    const working = members.filter(a => a.status === 'running').length
    const busy = working > 0
    const open = !phone || isOpen(room.id)
    // The room's accessible name (S22 as amended 3 November 2026, site-gates PN-3): "one working now" for one desk, "{n} working now" as a numeral for two or more.
    const workingWords = working === 1 ? ', one working now' : working > 1 ? `, ${working} working now` : ''
    return (
      <div
        key={room.id}
        id={`room-${room.id}`}
        className={`room room-${room.id}${room.panel ? ' panel' : ''}${busy ? ' busy' : ''}${open ? '' : ' collapsed'}`}
        style={{ ['--area' as string]: room.area, ['--tc' as string]: `var(--room-${room.colour})` }}
        role="group"
        aria-label={`${room.name}, ${seated} agents${workingWords}`}
      >
        <span className="door" aria-hidden="true" />
        <RoomHead
          id={room.id}
          name={room.name}
          busy={busy}
          note={<>{seated} {seated === 1 ? 'agent' : 'agents'} · {room.note}</>}
          phone={phone}
          open={open}
          onToggle={toggle}
        />
        <Scene room={room} members={members} selected={selected} speaker={speaker} bodyId={`room-${room.id}-body`} collapsed={!open} onSelect={onSelect} />
      </div>
    )
  }
  return (
    <section className="floor" aria-label="Office floor plan">
      {/* The rooms come first in the document, the breakout space after them (the phone's order). At 1200px and wider the stylesheet puts the Site studio across the floor, the breakout space in the left column under it and the other five rooms in the right (build-plan.md v9). */}
      {office.rooms.filter(r => r.id === 'site').map(renderRoom)}
      <div className="rooms">
        {office.rooms.filter(r => r.id !== 'site').map(renderRoom)}
      </div>
      <Lounge lounge={lounge} selected={selected} phone={phone} open={!phone || isOpen('lounge')} onToggle={toggle} onSelect={onSelect} />
    </section>
  )
}
