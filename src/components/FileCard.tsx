import { useEffect, useRef, type FocusEvent } from 'react'
import type { AgentView, LiveState } from '../types'
import { office, roomById } from '../data'
import { formatDate } from '../utils/time'
import { statusWords } from './Desk'
import { deskSvg } from './cast'
import { Drawing } from './Drawing'

export type Selection = { kind: 'agent'; id: string } | { kind: 'skill'; id: string } | null

type Props = { selection: Selection; agents: AgentView[]; live: LiveState; onClose: () => void; onLeave: () => void }

const PROVEN: Record<string, string> = {
  'in-service': 'In service',
  proving: 'Proving itself',
  'not-yet-run': 'Not yet run',
}

// The file card: a side panel on desktop, a sheet from the bottom on a phone
// (S10). Focus lands on the panel itself when it opens. It closes on its Close
// button ("Close" signed 3 November 2026), on Escape, on a click outside it,
// on Tab out of it, or on the opener being clicked again.
export function FileCard({ selection, agents, live, onClose, onLeave }: Props) {
  // Tab out of the panel closes it, so focus never lands under it (site-gates G1-11).
  // A press on a desk, a sitter or a book blurs the panel before its click arrives,
  // so that blur is left to the click, which closes the card when it is the opener
  // and swaps it when it is not (site-gates G1-17, confirmed in Chrome). The press
  // is remembered from pointerdown in the capture phase, because Safari and Firefox
  // on a Mac do not focus a clicked button and the blur then names no relatedTarget
  // (site-gates LP-1; Safari's path emulated in Chrome, not run in Safari).
  const pressOnOpener = useRef(false)
  useEffect(() => {
    const down = (e: PointerEvent) => { pressOnOpener.current = !!(e.target as Element | null)?.closest?.('.desk, .lounger, .book') }
    const up = () => { pressOnOpener.current = false }
    document.addEventListener('pointerdown', down, true)
    document.addEventListener('pointerup', up, true)
    return () => {
      document.removeEventListener('pointerdown', down, true)
      document.removeEventListener('pointerup', up, true)
    }
  }, [])
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    const to = e.relatedTarget as HTMLElement | null
    if (e.currentTarget.contains(to) || to?.closest('.desk, .lounger, .book') || pressOnOpener.current) return
    // Tab past the card's end leaves the page, since the card is last in it: the
    // card closes and hands focus back to its opener rather than to nothing
    // (site-gates G1-2). A move to anything else on the page leaves focus there.
    if (to) onLeave()
    else onClose()
  }
  const panel = useRef<HTMLElement>(null)
  useEffect(() => { panel.current?.focus({ preventScroll: true }) }, [selection])
  // The panel keeps below the header (S16) and, since round 3, below the floor
  // intro and the key too: its top is the floor's top edge while that is in
  // view, so it never covers the intro's full measure or the pause control,
  // and 16px from the top once the page has scrolled past. The sheet on a
  // phone ignores the value (top: auto).
  useEffect(() => {
    const floor = document.querySelector('.floor')
    const el = panel.current
    if (!floor || !el) return
    const place = () => el.style.setProperty('--card-top', `${Math.max(16, Math.round(floor.getBoundingClientRect().top))}px`)
    place()
    window.addEventListener('scroll', place, { passive: true })
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place)
      window.removeEventListener('resize', place)
    }
  }, [selection])

  if (selection?.kind === 'skill') {
    const skill = office.skills.find(s => s.id === selection.id)
    const shelf = office.shelves.find(s => s.id === skill?.shelf)
    if (!skill || !shelf) return null
    return (
      <>
        <button type="button" className="card-backdrop" aria-hidden="true" tabIndex={-1} onClick={onClose} />
        <aside ref={panel} tabIndex={-1} onBlur={onBlur} className="card" role="dialog" aria-labelledby="card-h" style={{ ['--tc' as string]: `var(--${shelf.colour})` }}>
          <div className="card-band" />
          <button type="button" className="card-close" onClick={onClose}>Close</button>
          <div className="card-body">
            <div>
              <div className="team">Library · {shelf.name}</div>
              <h2 id="card-h">{skill.name ?? skill.id}</h2>
              {skill.name && <div className="id">{skill.id}</div>}
            </div>
            <p className="does">{skill.does}</p>
            <dl>
              <div><dt>Kind</dt><dd>A skill I wrote. Claude uses it when that job comes up.</dd></div>
              <div><dt>Runs in</dt><dd>{skill.where === 'terminal' ? 'Claude Code sessions in the terminal.' : 'Cowork, chat and any claude.ai project.'}</dd></div>
            </dl>
          </div>
        </aside>
      </>
    )
  }

  const agent = selection?.kind === 'agent' ? agents.find(a => a.id === selection.id) : undefined
  if (!agent) return null

  const room = roomById[agent.room]
  const working = agent.status === 'running'
  // When it last worked: only what the live tables say. While they are loading
  // or out of reach the card says it cannot see (S27); once they have answered,
  // "Not seen working here yet" is true of an agent with no row (S28a).
  const seen = working
    ? null
    : live !== 'live' && live !== 'sample'
      ? 'I can\'t see when this one last worked right now.'
      : agent.lastActive
        ? `Last seen at work ${formatDate(agent.lastActive)}`
        : 'Not seen working here yet'

  return (
    <>
      <button type="button" className="card-backdrop" aria-hidden="true" tabIndex={-1} onClick={onClose} />
      <aside ref={panel} tabIndex={-1} onBlur={onBlur} className="card" role="dialog" aria-labelledby="card-h" style={{ ['--tc' as string]: `var(--${room.colour})` }}>
        <div className="card-band" />
        <button type="button" className="card-close" onClick={onClose}>Close</button>
        <div className="card-body">
          <div>
            <div className="team">{room.name}</div>
            <h2 id="card-h">{agent.name}</h2>
            <div className="id">{agent.id}</div>
          </div>
          <Drawing className="card-pic" svg={deskSvg(agent, room.colour, working ? 'work' : 'quiet', 'card')} />
          <p className="quote">“{agent.says}”</p>
          <p className="does">{agent.does}</p>
          {agent.gate && <p className="gate-line"><b>A gate.</b> {agent.gate}</p>}
          {agent.cardNote && <p className="gate-line">{agent.cardNote}</p>}
          <dl>
            <div>
              <dt>Status</dt>
              <dd>
                {working ? <><span className="working-line">{statusWords(agent)}</span><span className="busy-line">{agent.busy}</span></> : seen}
                <br />
                {PROVEN[agent.proven]}. {agent.note}
              </dd>
            </div>
            <div><dt>Model</dt><dd>{agent.installed ? agent.model ?? 'Not named in its file' : 'Not installed'}</dd></div>
          </dl>
        </div>
      </aside>
    </>
  )
}
