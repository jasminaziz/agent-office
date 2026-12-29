import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import type { AgentView, LiveState, Lounge as LoungeView, Room } from '../types'
import { office, roomFromHash, roomsOpenAtStart } from '../data'
import { Desk } from './Desk'
import { Lounge } from './Lounge'
import { RoomHead } from './RoomHead'
import { doorSvg, faceSvg, tableSvg } from './cast'
import { Drawing } from './Drawing'

type Props = {
  agents: AgentView[]
  lounge: LoungeView
  live: LiveState
  selected: string | null
  phone: boolean        // under 760px each room collapses from its header (build-plan.md v7)
  settled: boolean      // the live tables have answered once: the rooms' start state is decided then (a failed answer decides nothing, site-gates PN-1)
  onSelect: (id: string, opener: HTMLElement) => void
}

// The breakout space comes after this room in the document, which is where it
// starts in the plan: under the Governance office (build-plan.md v20).
const LOUNGE_AFTER = 'gov'
const ROOM_IDS = [...office.rooms.map(r => r.id), 'lounge']

// Which rooms are open on a phone (build-plan.md v7). The start state is
// decided once, at the first successful live answer (a failed first answer
// decides nothing, so a later success can still open a working room): a room
// with a desk working then starts open, so a working desk is never hidden, and
// every other room and the breakout space start closed. It is frozen there: a
// desk that starts or stops working later moves nothing under the reader. The
// reader's own taps, and a link to a room, are kept over the start state. At
// 761px and wider every room is open and there is no control.
function useOpenRooms(agents: AgentView[], settled: boolean) {
  const [starting, setStarting] = useState<Set<string> | null>(null)
  const [choice, setChoice] = useState<Record<string, boolean>>({})

  // Opening or closing moves nothing the reader is looking at: the element's top
  // is read before the change and the window scrolled by the difference after it.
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

  // Open a room and bring it into view: from a link on load, a change of hash,
  // or the phone's map (which works on a second tap of the same room too).
  const goTo = useCallback((id: string) => {
    setChoice(c => ({ ...c, [id]: true }))
    requestAnimationFrame(() => document.getElementById(`room-${id}`)?.scrollIntoView())
  }, [])
  useEffect(() => {
    const follow = () => { const id = roomFromHash(window.location.hash); if (id) goTo(id) }
    follow()
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [goTo])

  const isOpen = useCallback((id: string) => choice[id] ?? starting?.has(id) ?? false, [choice, starting])
  const toggle = useCallback((id: string, el: HTMLElement) => {
    hold(el)
    setChoice(c => ({ ...c, [id]: !(c[id] ?? starting?.has(id) ?? false) }))
  }, [starting])

  return { isOpen, toggle, goTo }
}

// A closed room's people, small, inside its header button on a phone. A working
// one sits on lime with an ink ring round its head, so lime never meets red.
function Faces({ people }: { people: AgentView[] }) {
  if (!people.length) return null
  return (
    <span className="faces" aria-hidden="true">
      {people.map(a => {
        const colour = office.rooms.find(r => r.id === a.room)?.colour ?? 'cobalt'
        const working = a.status === 'running'
        return <Drawing key={a.id} className={working ? 'on' : ''} svg={faceSvg(a, colour, working)} />
      })}
    </span>
  )
}

// The floor (S28b, build-plan.md v20): a plan of rooms with ink walls and
// doors. At 1200px and wider the stylesheet lays it out as the signed plan; the
// document order, and so the tab order, is the plan's reading order. On a phone
// the small map comes first, one link per room, and each room opens and closes
// from its header.
export function Office({ agents, lounge, live, selected, phone, settled, onSelect }: Props) {
  const { isOpen, toggle, goTo } = useOpenRooms(agents, settled)
  const away = useMemo(() => new Set([...lounge.cooler, ...lounge.sofas].map(a => a.id)), [lounge])

  const renderRoom = (room: Room) => {
    const members = agents.filter(a => a.room === room.id)
    const seated = members.filter(a => a.installed).length
    const working = members.filter(a => a.status === 'running').length
    const open = !phone || isOpen(room.id)
    // The room's accessible name (S22 as amended): "{room}, {n} agents", "agent" for one, then "one working now" or "{n} working now".
    const workingWords = working === 1 ? ', one working now' : working > 1 ? `, ${working} working now` : ''
    return (
      <div
        key={room.id}
        id={`room-${room.id}`}
        className={`room room-${room.id}${working ? ' busy' : ''}${open ? '' : ' collapsed'}`}
        style={{ ['--tc' as string]: `var(--${room.colour})` }}
        role="group"
        aria-label={`${room.name}, ${seated} ${seated === 1 ? 'agent' : 'agents'}${workingWords}`}
      >
        <Drawing className="wall-door" svg={doorSvg} />
        <RoomHead id={room.id} name={room.name} working={working} note={room.note} phone={phone} open={open}
          faces={phone && !open ? <Faces people={members} /> : null} onToggle={toggle} />
        <div className={`desks team-${room.id}`} id={`room-${room.id}-body`} hidden={!open}>
          {/* The Last-look table's four sit round one drawn table (S18). */}
          {room.id === 'panel' && <Drawing className="round-table" svg={tableSvg} />}
          {members.map((a, i) => <Desk key={a.id} agent={a} room={room} index={i} selected={selected === a.id} away={away.has(a.id)} onSelect={onSelect} />)}
        </div>
      </div>
    )
  }

  const loungeOpen = !phone || isOpen('lounge')
  const inLounge = [...lounge.cooler, ...lounge.sofas]
  const loungeEl = (
    <Lounge key="lounge" lounge={lounge} live={live} selected={selected} phone={phone} open={loungeOpen}
      faces={phone && !loungeOpen ? <Faces people={inLounge} /> : null} onToggle={toggle} onSelect={onSelect} />
  )

  const mapRooms = [...office.rooms.map(r => ({ id: r.id, name: r.name, colour: r.colour as string })), { id: 'lounge', name: 'Breakout space', colour: 'pale-apricot' }]
  const jump = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault()
    history.replaceState(null, '', `#room-${id}`)
    goTo(id)
  }

  return (
    <>
      {phone && (
        <nav className="mini" aria-label="Floor plan. Tap a room to go to it.">
          {mapRooms.map(r => {
            const w = agents.filter(a => a.room === r.id && a.status === 'running').length
            return (
              <a key={r.id} href={`#room-${r.id}`} className={`m-${r.id}`} style={{ ['--tc' as string]: `var(--${r.colour})` }} onClick={e => jump(e, r.id)}>
                <span>{r.name}</span>
                {w > 0 && <b><i className="swatch lime" aria-hidden="true" />{w} working</b>}
              </a>
            )
          })}
        </nav>
      )}
      <section className="floor" aria-label="Office floor plan">
        {office.rooms.flatMap(room => (room.id === LOUNGE_AFTER ? [renderRoom(room), loungeEl] : [renderRoom(room)]))}
      </section>
    </>
  )
}
