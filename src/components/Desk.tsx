import type { AgentView, Room } from '../types'

type Props = {
  agent: AgentView
  room: Room
  index: number
  selected: boolean
  speaking: boolean     // the one working bubble open right now (S12)
  facing?: 'up' | 'down' // 'down' puts the head above the desk and the plate above the head, for the far row of a pod or the table (S18)
  object?: string       // what sits on the desk; by position unless the room says (the Substack desk has its lamp, round 3)
  bubble?: 'above' | 'below' // where the bubble opens (build-plan.md v11): above the desk where its own pod's seats are above it, below the plate where the room's description is
  onSelect: (id: string, opener: HTMLElement) => void
}

const BAR_HEIGHTS = ['55%', '90%', '40%', '75%']
// Something on every desk, by position: a mug, a plant, a stack of paper.
const OBJECTS = ['obj-mug', 'obj-plant', 'obj-paper']

// No surface name on the public page (S12): a working agent is working now, and where from stays private.
export function statusWords(agent: AgentView): string {
  if (!agent.installed) return 'Not installed on the Mac'
  if (agent.status === 'running') return 'Working now'
  if (agent.status === 'error') return 'Last run ended in an error'
  return 'Quiet'
}

// A desk is two things (round 3): the character at its desk (the seat: desk
// surface with its screen and object, chair, head) and one solid plate holding
// the plain name, the file id on one line (ruled 2 November 2026) and one row of
// chips: the model, a Gate chip where its verdict holds work, a New chip on an
// agent not yet run on real work. A working desk is marked by a pulsing ring,
// moving screen bars and the Working tag, as well as by lime (S10); its bubble
// carries the signed busy line (S13), one bubble open at a time (S12). The
// bubble is out of flow and opens below the plate unless the desk's own pod
// has a row of seats above it (then above, over those drawn seats), so it
// never covers the room's description or a plate's words and moves nothing
// (build-plan.md v11, after the walls left the rooms).
export function Desk({ agent, room, index, selected, speaking, facing = 'up', object, bubble = 'below', onSelect }: Props) {
  const working = agent.status === 'running'
  const classes = ['desk']
  if (working) classes.push('working')
  if (working && speaking) classes.push('speaking')
  if (!agent.installed) classes.push('empty')
  if (facing === 'down') classes.push('down')
  if (bubble === 'above') classes.push('bubble-above')

  const modelChip = agent.installed ? agent.model ?? 'Model unknown' : 'Not installed'

  return (
    <button
      type="button"
      className={classes.join(' ')}
      aria-pressed={selected}
      aria-label={`${agent.name}, ${agent.id}, ${room.name}, ${modelChip}${agent.gate ? ', a gate' : ''}${agent.proven === 'not-yet-run' ? ', new' : ''}. ${statusWords(agent)}. Open file card.`}
      style={{ ['--d' as string]: `${(index * 0.37) % 2.6}s` }}
      onClick={e => onSelect(agent.id, e.currentTarget)}
    >
      <span className="bubble" aria-hidden="true">
        {working ? (
          <b>{agent.busy}</b>
        ) : (
          <>
            <b>{agent.says}</b>
            {agent.does}
          </>
        )}
      </span>
      <span className="seat" aria-hidden="true">
        <span className="surf">
          {working && <span className="tag working-tag">Working</span>}
          <span className="screen">
            {BAR_HEIGHTS.map((h, i) => <i key={i} style={{ ['--h' as string]: h }} />)}
          </span>
          <i className={`obj ${object ?? OBJECTS[index % OBJECTS.length]}`} />
        </span>
        <span className="chair" />
        <span className="head" />
      </span>
      <span className="plate">
        <span className="name">{agent.name}</span>
        <span className="id">{agent.id}</span>
        <span className="chips">
          <span className="model">{modelChip}</span>
          {agent.gate && <span className="model gate-chip">Gate</span>}
          {agent.proven === 'not-yet-run' && <span className="model new-chip">New</span>}
        </span>
      </span>
    </button>
  )
}
