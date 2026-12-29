import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useDashboardData } from './data/useDashboardData'
import { office, scheduleSummary } from './data'
import { relativeTime } from './utils/time'
import type { LiveState } from './types'
import { Header } from './components/Header'
import { Office } from './components/Office'
import { FileCard, type Selection } from './components/FileCard'
import { Library } from './components/Library'
import { Footer } from './components/Footer'
import { BubbleLayer } from './components/Bubble'

const PHONE = '(max-width: 760px)'
// "Tap" wherever a desk cannot be hovered: a phone, and a tablet held in the hand.
const TAP = '(max-width: 760px), (hover: none)'

function useMedia(query: string): boolean {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setMatch(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])
  return match
}

// The key's pause control (S16, WCAG 2.2.2). Paused, the body carries
// data-motion="paused": the stylesheet stops every looping animation (the
// heads' nod, the working floor's glow and the raised prop, the live label's
// ping) and the working bubble stops moving from desk to desk. It starts
// paused when the visitor's system asks for reduced motion, so the label is
// always true; pressing "Play motion" then plays it, because the press is
// theirs. The state holds while the page is open.
function useMotion(): [boolean, () => void] {
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useLayoutEffect(() => {
    if (paused) document.body.setAttribute('data-motion', 'paused')
    else document.body.removeAttribute('data-motion')
  }, [paused])
  const toggle = useCallback(() => setPaused(p => !p), [])
  return [paused, toggle]
}

// One working bubble is open at a time (S12), moving between the working desks
// every four seconds, held while a working desk is hovered or focused, and still
// while motion is paused: hover or focus a desk to read it then. A tap is not a
// hover: a finger leaves no pointer behind to say it has gone, so it holds nothing.
const SPEAK_MS = 4000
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
    const touch = (e: Event) => (e as PointerEvent).pointerType === 'touch'
    const over = (e: Event) => { if (!touch(e)) setHeld(Boolean((e.target as Element | null)?.closest?.('.desk.working'))) }
    const out = (e: Event) => { if (!touch(e) && (e.target as Element | null)?.closest?.('.desk.working')) setHeld(false) }
    document.addEventListener('pointerover', over)
    document.addEventListener('focusin', over)
    document.addEventListener('pointerout', out)
    document.addEventListener('focusout', out)
    return () => {
      document.removeEventListener('pointerover', over)
      document.removeEventListener('focusin', over)
      document.removeEventListener('pointerout', out)
      document.removeEventListener('focusout', out)
    }
  }, [])
  return working.length ? working[i % working.length] : null
}

// The back-to-top button shows once the page has scrolled 300px (jasminaziz.co.uk's
// scroll-top.js, carried across under deck S21).
function useScrolledPast(px: number): boolean {
  const [past, setPast] = useState(false)
  useEffect(() => {
    const read = () => setPast(window.scrollY > px)
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [px])
  return past
}

// The live label (S22's wording, moved beside the floor's heading by S28a):
// lime only while the live tables answer.
function LiveLabel({ live, checkedAt }: { live: LiveState; checkedAt: Date | null }) {
  // This public copy's own line (signed for the copy in November 2026): it makes its activity up and says so.
  if (live === 'sample') return <span className="live-label" role="status"><span aria-hidden="true">◌ </span>Sample data, not live</span>
  if (live === 'live') return <span className="live-label on" role="status"><span className="ping" aria-hidden="true" />Live · refreshed {checkedAt ? relativeTime(checkedAt.toISOString()) : 'now'}</span>
  if (live === 'unavailable') return <span className="live-label" role="status"><span aria-hidden="true">◌ </span>Live state unavailable{checkedAt ? `, tried ${relativeTime(checkedAt.toISOString())}` : ''}</span>
  return <span className="live-label" role="status"><span aria-hidden="true">◌ </span>Loading live state</span>
}

// Page order (S1 as amended by S22, S26 and S28): the header; the floor with its
// heading, live label, intro and key, the plan, and under it the gate small
// print, the counts and the schedule line; the library; the AI set-up block;
// the shared footer with The Office's own line in it. The file card is a panel beside the
// floor (a sheet on a phone), opened by a desk, a sitter or a book.
export default function App() {
  const { agents, tasks, lounge, live, checkedAt } = useDashboardData()
  const [selection, setSelection] = useState<Selection>(null)
  const opener = useRef<HTMLElement | null>(null)
  const phone = useMedia(PHONE)
  const tap = useMedia(TAP)
  const [paused, toggleMotion] = useMotion()
  const scrolled = useScrolledPast(300)
  const speaker = useSpeaker(agents.filter(a => a.status === 'running').map(a => a.id), paused)
  const installed = agents.filter(a => a.installed).length
  const schedule = scheduleSummary(tasks)

  // Clicking the same desk again closes the card; a different one swaps it.
  // The opener comes from the click itself, because Safari and Firefox do not
  // focus a clicked button.
  const select = useCallback((next: Exclude<Selection, null>, el: HTMLElement) => {
    setSelection(current => {
      if (current && current.kind === next.kind && current.id === next.id) return null
      opener.current = el
      return next
    })
  }, [])

  // Close and hand focus back to the opener (Escape, Close, the backdrop). The
  // focus call waits a frame so that on a phone the page is no longer inert
  // when it lands (site-gates G1-17).
  const close = useCallback(() => {
    setSelection(null)
    requestAnimationFrame(() => opener.current?.focus())
  }, [])
  // Close and leave focus where the reader took it (a click outside, Tab out).
  const dismiss = useCallback(() => setSelection(null), [])

  useEffect(() => {
    if (!selection) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('.card') || t.closest('.desk, .lounger, .book')) return
      dismiss()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [selection, close, dismiss])

  return (
    <>
      <div className="page" inert={phone && selection !== null}>
        <Header />

        <main className="wrap">
          <section aria-labelledby="floor-h">
            <div className="section-head floor-head">
              <h2 id="floor-h">The office floor</h2>
              <LiveLabel live={live} checkedAt={checkedAt} />
              <p>{tap ? 'Tap a desk to see what an agent does.' : 'Hover over a desk to hear what an agent does. Click it for the full card.'}</p>
            </div>
            {/* The key (S13's working line; the Gate line as S28a signed it, cleared there by governance-reviewer), ending in the pause control (S16). */}
            <div className="legend" role="group" aria-label="Key">
              <span><i className="swatch lime" /> Working now (sample data)</span>
              <span><i className="swatch gate">Gate</i> a check I run before work goes out. A pass is only that check's result.</span>
              <button type="button" className={`motion${paused ? ' paused' : ''}`} onClick={toggleMotion}>
                <i aria-hidden="true" />{paused ? 'Play motion' : 'Pause motion'}
              </button>
            </div>
            <Office
              agents={agents}
              lounge={lounge}
              live={live}
              selected={selection?.kind === 'agent' ? selection.id : null}
              phone={phone}
              settled={live === 'live' || live === 'sample'}
              onSelect={(id, el) => select({ kind: 'agent', id }, el)}
            />
            {/* The small print on what a pass means (S22's words, moved here by S28a and cleared here by governance-reviewer: it does not move without that agent). */}
            <p className="gate-limit"><i className="swatch gate">Gate</i><span>I keep the work back until a gate's own verdict is a pass, and each desk's card gives its condition. A pass is only that check's result. It carries no legal sign-off or clearance, and no guarantee.</span></p>
            <div className="floor-foot">
              <p className="stats-line"><b>{installed}</b> agents in <b>{office.rooms.length}</b> teams.</p>
              <p className="timer-line">
                <span className="clock" aria-hidden="true" />
                <span><b>{schedule.count}</b> jobs run on a schedule{schedule.lastRan ? <> · last ran {relativeTime(schedule.lastRan)}</> : null}</span>
              </p>
            </div>
          </section>

          <Library selected={selection?.kind === 'skill' ? selection.id : null} onSelect={(id, el) => select({ kind: 'skill', id }, el)} />

          {/* The way into AI set-up (S26b): the heading, the line and the button, to the AI page. */}
          <section className="setup" aria-labelledby="setup-h">
            <div>
              <h2 id="setup-h">I can help you set up your own AI tools.</h2>
              <p>You don't need an office full of agents. We can work one-to-one, in a group or in a workshop, all built around what you do.</p>
            </div>
            <a href="https://www.jasminaziz.co.uk/ai">See how AI set-up works</a>
          </section>
        </main>

        <Footer />

        {/* Back to top (deck S21): jasminaziz.co.uk's button, its arrow and its accessible name. Shown after 300px of
            scrolling at widths under 900px; last in the document and inside the wrapper the sheet makes inert. It
            scrolls smoothly unless motion is paused, and hands focus to the header's first link without scrolling,
            because it hides itself at the top (site-gates PN-5). */}
        <button
          type="button"
          className={`scroll-top${scrolled ? ' is-visible' : ''}`}
          aria-label="Back to top"
          onClick={() => {
            document.querySelector<HTMLElement>('header a')?.focus({ preventScroll: true })
            window.scrollTo({ top: 0, behavior: paused ? 'auto' : 'smooth' })
          }}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M10 15V5M5 10l5-5 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <BubbleLayer speaker={speaker} off={phone && selection !== null} />
      {selection && <FileCard selection={selection} agents={agents} live={live} onClose={close} onLeave={dismiss} />}
    </>
  )
}
