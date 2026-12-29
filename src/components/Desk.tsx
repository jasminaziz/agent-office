import { useMemo } from 'react'
import type { AgentView, Room } from '../types'
import { deskSvg, type DeskState } from './cast'
import { Drawing } from './Drawing'

type Props = {
  agent: AgentView
  room: Room
  index: number
  selected: boolean
  away: boolean         // in the breakout space now: its chair is empty and it says "On a break"
  onSelect: (id: string, opener: HTMLElement) => void
}

// No surface name on the public page (S12): a working agent is working now, and
// where from stays private. "On a break" is the label over an empty
// desk (S28a), true only for an agent the breakout space has.
export function statusWords(agent: AgentView, away = false): string {
  if (!agent.installed) return 'Not installed on the Mac'
  if (agent.status === 'running') return 'Working now'
  if (away) return 'On a break'
  if (agent.status === 'error') return 'Last run ended in an error'
  return 'Quiet'
}

// A desk (build-plan.md v20, from the signed trial): the agent drawn behind its
// desk with the thing on it, and a plate under it with the plain name, the file
// id on one line and one row of chips (the model, and the Gate tag where its
// verdict holds work). Working, the floor behind the desk goes lime with an ink
// edge, a "Working" tag sits on it and the agent holds its prop up; on a break,
// the chair is empty with an "On a break" tag. The drawing is hidden from screen
// readers and the button's name says all of it. Its speech bubble is drawn by
// Bubble.tsx from the data-bubble attributes: the busy line while it works
// (S13), its says and does lines otherwise.
export function Desk({ agent, room, index, selected, away, onSelect }: Props) {
  const working = agent.status === 'running'
  const state: DeskState = working ? 'work' : away ? 'away' : 'quiet'
  // The same string for the same agent and state, so the drawing is left alone
  // on a re-render and its nod carries on where it was (Drawing.tsx).
  const { id, look } = agent
  const art = useMemo(() => deskSvg({ id, look }, room.colour, state), [id, look, room.colour, state])
  const modelChip = agent.installed ? agent.model ?? 'Model unknown' : 'Not installed'

  const classes = ['desk']
  if (working) classes.push('working')
  if (away) classes.push('away')
  if (!agent.installed) classes.push('empty')

  return (
    <button
      type="button"
      className={classes.join(' ')}
      data-agent={agent.id}
      data-bubble="below"
      data-bubble-title={working ? agent.busy : agent.says}
      data-bubble-text={working ? '' : agent.does}
      aria-pressed={selected}
      aria-label={`${agent.name}, ${agent.id}, ${room.name}, ${modelChip}${agent.gate ? ', a gate' : ''}. ${statusWords(agent, away)}. Open file card.`}
      style={{ ['--d' as string]: `${(index * 0.37) % 2.6}s` }}
      onClick={e => onSelect(agent.id, e.currentTarget)}
    >
      <Drawing className="seat" svg={art} />
      {away && <span className="away-tag" aria-hidden="true">On a break</span>}
      {working && <span className="working-tag" aria-hidden="true">Working</span>}
      <span className="plate">
        <span className="name">{agent.name}</span>
        <span className="id">{agent.id}</span>
        <span className="chips">
          <span className="model">{modelChip}</span>
          {agent.gate && <span className="model gate-chip">Gate</span>}
        </span>
      </span>
    </button>
  )
}
