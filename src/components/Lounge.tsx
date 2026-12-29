import { useMemo, type ReactNode } from 'react'
import type { AgentView, LiveState, Lounge as LoungeView } from '../types'
import { roomById } from '../data'
import { relativeTime } from '../utils/time'
import { RoomHead } from './RoomHead'
import { coolerSvg, doorSvg, kitchenSvg, plantSvg, sitSvg, standSvg } from './cast'
import { Drawing as Art } from './Drawing'

type Props = {
  lounge: LoungeView
  live: LiveState
  selected: string | null
  phone: boolean
  open: boolean
  faces?: ReactNode
  onToggle: (id: string, head: HTMLElement) => void
  onSelect: (id: string, opener: HTMLElement) => void
}

const NOTE = 'For agents that have worked in the last 24 hours. Anyone at the water cooler stopped at about the same time.'
const SOFA_SEATS = 3

type Pose = 'stand' | 'sofa' | 'cushion'

// One agent in the breakout space: a button with its name on a label and its
// figure under it, standing at the cooler, on the sofa or on a floor cushion.
// Its bubble (Bubble.tsx) and its name say when it was last seen working (S27).
function Sitter({ agent, pose, index, selected, onSelect }: { agent: AgentView; pose: Pose; index: number; selected: boolean; onSelect: Props['onSelect'] }) {
  const room = roomById[agent.room]
  const colour = room?.colour ?? 'cobalt'
  const seen = agent.lastActive ? `Last seen working ${relativeTime(agent.lastActive)}.` : ''
  const line = pose === 'stand' ? seen : `${seen} Still sitting.`
  const { id, look } = agent
  const mug = pose === 'stand' ? index % 2 === 0 : index % 2 === 1
  const svg = useMemo(() => (pose === 'stand' ? standSvg({ id, look }, colour, mug) : sitSvg({ id, look }, colour, mug, pose === 'cushion')), [id, look, colour, pose, mug])
  return (
    <button
      type="button"
      className={`lounger ${pose}`}
      data-bubble="above"
      data-bubble-title={agent.says}
      data-bubble-text={agent.does}
      data-bubble-note={line}
      aria-pressed={selected}
      aria-label={`${agent.name}, ${room?.name ?? ''}. ${line} Open file card.`}
      style={{ ['--tc' as string]: `var(--${colour})` }}
      onClick={e => onSelect(agent.id, e.currentTarget)}
    >
      <span className="tag-name">{agent.name}</span>
      <Art className="fig" svg={svg} />
    </button>
  )
}

// The breakout space (S28b, build-plan.md v20): an L of the plan. Its nook,
// under the Governance office at 1200px and wider, holds its head, the kitchen
// and the plant; its scene, beside the Brand room, holds the people: the group
// who stopped at about the same time standing at the water cooler, in rows;
// three on the sofa; anyone else on a floor cushion beside it, in rows. Heads
// come only from live rows. When the live tables have answered and nobody is
// in, the plant has the sofa. While they are loading or out of reach, nobody is
// shown and the room says so (S27). Below 1200px the two parts stack, the
// people before the kitchen. The wrapper and the nook carry no role, because
// at 1200px and wider they give their children to the floor's grid; the group
// is the scene, which holds everyone in the room.
export function Lounge({ lounge, live, selected, phone, open, faces, onToggle, onSelect }: Props) {
  const { cooler, sofas } = lounge
  const known = live === 'live' || live === 'sample'
  const count = cooler.length + sofas.length
  const sofa = sofas.slice(0, SOFA_SEATS)
  const cushions = sofas.slice(SOFA_SEATS)
  const plantOnSofa = known && count === 0
  const label = known ? `Breakout space, ${count} ${count === 1 ? 'agent' : 'agents'}` : 'Breakout space'
  const seat = (a: AgentView, i: number, pose: Pose) => <Sitter key={a.id} agent={a} pose={pose} index={i} selected={selected === a.id} onSelect={onSelect} />

  return (
    <div className="lounge">
      <div className="nook">
        <Art className="wall-door" svg={doorSvg} />
        <RoomHead id="lounge" anchor="room-lounge" name="Breakout space" working={0} note={NOTE} phone={phone} open={open} faces={faces} onToggle={onToggle} />
        <div className="nook-floor" hidden={!open}>
          <Art className="kitchen" svg={kitchenSvg} />
          {!plantOnSofa && <Art className="plant" svg={plantSvg} />}
        </div>
      </div>
      <div className={`scene${count >= 8 ? ' crowded' : ''}`} id="room-lounge-body" role="group" aria-label={label} hidden={!open}>
        {!known && <p className="lounge-line">I can't see who's in right now.</p>}
        {plantOnSofa && <p className="lounge-line">Nobody in. The plant is coping.</p>}
        <div className="spot cooler-spot">
          <Art className="cooler" svg={coolerSvg} />
          {cooler.length > 0 && <div className="standers">{cooler.map((a, i) => seat(a, i, 'stand'))}</div>}
        </div>
        {/* --seats sizes the sofa to who sits on it: three for the plant's own visit, at least two otherwise. */}
        <div className="spot sofa-spot" style={{ ['--seats' as string]: plantOnSofa ? 3 : Math.max(sofa.length, 2) }}>
          <i className="sofa-back" aria-hidden="true" />
          <i className="sofa-seat" aria-hidden="true" />
          <div className="on-sofa">{plantOnSofa ? <Art className="plant sat" svg={plantSvg} /> : sofa.map((a, i) => seat(a, i, 'sofa'))}</div>
          {sofa.length > 0 && <i className="sofa-table" aria-hidden="true" />}
        </div>
        {cushions.length > 0 && <div className="spot cushion-spot">{cushions.map((a, i) => seat(a, i, 'cushion'))}</div>}
      </div>
    </div>
  )
}
