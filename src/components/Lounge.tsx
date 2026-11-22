import type { ReactNode } from 'react'
import type { AgentView, Lounge as LoungeView } from '../types'
import { roomById } from '../data'
import { relativeTime } from '../utils/time'
import { Prop } from './Props'
import { RoomHead } from './RoomHead'

type Props = {
  lounge: LoungeView
  selected: string | null
  phone: boolean        // under 760px the room collapses from its header (build-plan.md v7)
  open: boolean
  onToggle: (id: string, head: HTMLElement) => void
  onSelect: (id: string, opener: HTMLElement) => void
}

// The breakout space (deck S4, redrawn under S10, composed as one room in
// round 3, cut back to one organised room in build-plan.md v9 from Jasmin's
// marked-up capture): four groups, top to bottom in the tall column and left
// to right in a wide one. The kitchen wall (a window and a shelf over the
// cupboards, the worktop, the fridge); the high table under its pendants with
// five stools; the round table with four chairs, the water cooler beside it
// and the snake plant; and the lounge, the L-shaped sofa with the coffee
// table inside it and the dracaena beside it, on the rug (the picture, the
// armchairs and the side table left with build-plan.md v11). Everyone in here comes from the same
// live rows that light the desks: no row, no head, and an agent shown working
// is at its desk and nowhere else (compose.ts). Copy B1 to B6 as signed, with
// S13's small print over B2 to B6 and S17's note over B2. The "Finished {time}
// ago. Still sitting." line lives in a sitter's bubble and in its accessible
// name.
function Lounger({ agent, selected, onSelect, finished }: { agent: AgentView; selected: boolean; onSelect: (id: string, opener: HTMLElement) => void; finished?: boolean }) {
  const room = roomById[agent.room]
  const line = finished && agent.lastActive ? `Finished ${relativeTime(agent.lastActive)}. Still sitting.` : null
  return (
    <button
      type="button"
      className={`lounger${finished ? ' seated' : ''}`}
      aria-pressed={selected}
      aria-label={`${agent.name}, ${room.name}.${line ? ` ${line}` : ''} Open file card.`}
      style={{ ['--tc' as string]: `var(--room-${room.colour})` }}
      onClick={e => onSelect(agent.id, e.currentTarget)}
    >
      <span className="bubble" aria-hidden="true">
        <b>{agent.says}</b>
        {agent.does}
        {line && <span className="finished">{line}</span>}
      </span>
      <span className="head" aria-hidden="true" />
      <span className="tag-name">{agent.name}</span>
    </button>
  )
}

// Where those who have knocked off sit, in order: the sofa's long side
// (three), its short side (three), the five stools, then floor cushions on the
// rug for anyone else: eleven seats before a cushion (the four armchairs left
// with build-plan.md v11). The round table's four chairs are the cooler
// group's (those who finished together): the first four sit, any more stand
// beside the cooler.
const SEATS = { sofaLong: 3, sofaShort: 3, stoolsBack: 3, stoolsFront: 2 }
const CHAIRS = 4

function Kitchenette() {
  return (
    <span className="kitchenette" aria-hidden="true">
      <i className="cupboards"><i /><i /><i /></i>
      <i className="fridge"><i /></i>
      <i className="worktop"><i /><i /></i>
      <i className="coffee-machine"><i /></i>
      <i className="kettle" />
      <i className="mug one" />
      <i className="mug two" />
    </span>
  )
}

export function Lounge({ lounge, selected, phone, open, onToggle, onSelect }: Props) {
  const { cooler, sofas } = lounge
  const empty = cooler.length === 0 && sofas.length === 0
  const inRoom = cooler.length + sofas.length

  let n = 0
  const take = (count: number) => sofas.slice(n, (n += count))
  const sofaLong = take(SEATS.sofaLong)
  const sofaShort = take(SEATS.sofaShort)
  const stoolsBack = take(SEATS.stoolsBack)
  const stoolsFront = take(SEATS.stoolsFront)
  const cushions = sofas.slice(n)
  const atTable = cooler.slice(0, CHAIRS)
  const standing = cooler.slice(CHAIRS)
  const sitter = (a: AgentView) => <Lounger key={a.id} agent={a} selected={selected === a.id} onSelect={onSelect} finished />
  const stander = (a: AgentView) => <Lounger key={a.id} agent={a} selected={selected === a.id} onSelect={onSelect} />
  const seat = (kind: 'chair' | 'stool', a: AgentView | undefined, i: number, extra?: string, who: (a: AgentView) => ReactNode = sitter) => (
    <span key={i} className={`seat-${kind}${extra ? ` ${extra}` : ''}`}><Prop kind={kind} />{a && who(a)}</span>
  )

  return (
    <div
      id="room-lounge"
      className={`room lounge${open ? '' : ' collapsed'}`}
      style={{ ['--area' as string]: 'lounge' }}
      role="group"
      aria-label={`Breakout space, ${inRoom} ${inRoom === 1 ? 'agent' : 'agents'}`}
    >
      <span className="door" aria-hidden="true" />
      <RoomHead
        id="lounge"
        name="Breakout space"
        note="Who has been working together, and who has knocked off. Sample data in this copy."
        phone={phone}
        open={open}
        onToggle={onToggle}
      />
      {/* The body the header controls on a phone: the empty line and the scene together, hidden when the room is closed. */}
      <div className="room-body" id="room-lounge-body" hidden={!open}>
      {empty && <p className="room-note lounge-empty">Nobody in. The plant is coping.</p>}
      <div className="lounge-body">
        {/* The kitchen wall: the window and the pothos shelf sit over the cupboards. */}
        <div className="group kitchen-wall" aria-hidden="true">
          <div className="wall-top"><Prop kind="window" /><Prop kind="pothos" className="on-shelf" /></div>
          <Kitchenette />
        </div>
        {/* The high table under its pendants on their rail, three stools behind and two in front. */}
        <div className="group high-table">
          <span className="pendants" aria-hidden="true"><i className="rail" /><Prop kind="pendant" /><Prop kind="pendant" /></span>
          <div className="seats stools-back">{[0, 1, 2].map(i => seat('stool', stoolsBack[i], i))}</div>
          <Prop kind="hightable" />
          <div className="seats stools-front">{[0, 1].map(i => seat('stool', stoolsFront[i], i))}</div>
        </div>
        {/* The round table with four chairs, the water cooler beside it and the snake plant in the corner: the cooler group sits here, and anyone past the fourth stands by the cooler. */}
        <div className="group cafe">
          {cooler.length > 0 && <span className="zone-label">At the water cooler, comparing notes</span>}
          <div className="cafe-scene">
            <div className="cafe-table">
              <div className="seats cafe-top">{seat('chair', atTable[0], 0, 'facing-down', stander)}</div>
              <div className="cafe-middle">
                {seat('chair', atTable[1], 1, 'facing-right', stander)}
                <Prop kind="cafetable" />
                {seat('chair', atTable[2], 2, 'facing-left', stander)}
              </div>
              <div className="seats cafe-bottom">{seat('chair', atTable[3], 3, undefined, stander)}</div>
            </div>
            <div className="cooler-corner" aria-hidden="true">
              <span className="water-cooler"><i className="jug" /><i className="stand" /></span>
              <Prop kind="snakeplant" />
            </div>
          </div>
          {standing.length > 0 && <div className="seats standing">{standing.map(stander)}</div>}
        </div>
        {/* The lounge (build-plan.md v11): the rug with the L-shaped sofa, its long side along the top and short side down the left, the sitters on its cushions; the coffee table inside the L; the dracaena on the rug beside the long side's arm, clear of every seat; floor cushions at the foot for anyone past the seats. */}
        <div className="group rug-group">
          {sofas.length > 0 && <span className="zone-label">Feet up for now</span>}
          <div className="rug-scene">
            <Prop kind="rug" />
            <div className="seats sofa-long"><Prop kind="sofa" /><i className="cushion e" aria-hidden="true" />{sofaLong.map(sitter)}</div>
            <div className="seats sofa-short"><Prop kind="sofaend" /><i className="cushion f" aria-hidden="true" />{sofaShort.map(sitter)}</div>
            <div className="rug-middle">
              <span className="coffee-table" aria-hidden="true" />
              <Prop kind="dracaena" className="by-the-sofa" />
            </div>
            {cushions.length > 0 && <div className="seats cushions">{cushions.map(sitter)}</div>}
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}
