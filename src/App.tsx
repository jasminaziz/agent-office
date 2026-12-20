import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useDashboardData } from './data/useDashboardData'
import { office, scheduleSummary } from './data'
import { relativeTime } from './utils/time'
import { Header } from './components/Header'
import { Office } from './components/Office'
import { FileCard, type Selection } from './components/FileCard'
import { Library } from './components/Library'
import { Footer } from './components/Footer'

const PHONE = '(max-width: 760px)'

function usePhone(): boolean {
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches)
  useEffect(() => {
    const mq = window.matchMedia(PHONE)
    const onChange = () => setPhone(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return phone
}

// The key's pause control (S16, WCAG 2.2.2). Paused, the body carries
// data-motion="paused": the stylesheet stops every looping animation (the
// rings, the bars, the heads, the nameplate dot, the live pill's ping) and the
// working bubble stops cycling. It starts paused when the visitor's system asks
// for reduced motion, so the label is always true; pressing "Play motion" then
// plays it, because the press is theirs. The state holds while the page is open.
function useMotion(): [boolean, () => void] {
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useLayoutEffect(() => {
    if (paused) document.body.setAttribute('data-motion', 'paused')
    else document.body.removeAttribute('data-motion')
  }, [paused])
  const toggle = useCallback(() => setPaused(p => !p), [])
  return [paused, toggle]
}

// The back-to-top button shows once the page has scrolled 300px (jasminaziz.co.uk's
// scroll-top.js, carried across under deck S21). The listener is passive and the
// state only flips at the threshold.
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

// Page order (S1 as amended by S10 and S22): header, the office floor with the
// breakout space and the counts under it, the library, footer. The file card is a panel beside the
// floor (a sheet on a phone), opened by a desk, a head or a book.
export default function App() {
  const { agents, tasks, lounge, live, checkedAt } = useDashboardData()
  const [selection, setSelection] = useState<Selection>(null)
  const opener = useRef<HTMLElement | null>(null)
  const phone = usePhone()
  const [paused, toggleMotion] = useMotion()
  const scrolled = useScrolledPast(300)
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

  // Escape hushes the hover bubbles until the pointer moves again (WCAG 1.4.13).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') document.body.setAttribute('data-hush', '') }
    const onMove = () => document.body.removeAttribute('data-hush')
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousemove', onMove)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousemove', onMove)
    }
  }, [])

  return (
    <>
      <div className="min-h-screen flex flex-col" inert={phone && selection !== null}>
        <Header live={live} checkedAt={checkedAt} />

        <main className="wrap flex-1" style={{ paddingTop: 28 }}>
          <section aria-labelledby="floor-h">
            <div className="section-head">
              <h2 id="floor-h">The office floor</h2>
              <p>Hover or tap a desk to hear what an agent does; click it for its card.</p>
            </div>
            {/* The key (S13's lines), above the floor (S19), ending in the pause control ("Pause motion" and "Play motion", signed in S16). */}
            <div className="legend" role="group" aria-label="Key">
              <span><i className="swatch lime" /> Working now (sample data)</span>
              <span><i className="swatch gate">Gate</i> a check I run before work goes out</span>
              <span><i className="swatch new">New</i> still waiting for its first real job</span>
              <button type="button" className={`motion${paused ? ' paused' : ''}`} onClick={toggleMotion}>
                <i aria-hidden="true" />{paused ? 'Play motion' : 'Pause motion'}
              </button>
            </div>
            <Office
              agents={agents}
              lounge={lounge}
              selected={selection?.kind === 'agent' ? selection.id : null}
              paused={paused}
              phone={phone}
              settled={live === 'live'}
              onSelect={(id, el) => select({ kind: 'agent', id }, el)}
            />
            {/* The floor's foot (S22's order): the counts as one sentence in S18's wording and the schedule line, together under the floor and above the library. */}
            <div className="floor-foot">
              <p className="stats-line">
                <b>{installed}</b> agents at their desks, in <b>{office.rooms.length}</b> teams, and <b>{office.skills.length}</b> skills on the shelf.
              </p>
              <p className="timer-line">
                <span className="clock" aria-hidden="true" />
                <span><b>{schedule.count}</b> jobs run on a schedule{schedule.lastRan ? <> · last ran {relativeTime(schedule.lastRan)}</> : null}</span>
              </p>
            </div>
          </section>

          <Library selected={selection?.kind === 'skill' ? selection.id : null} onSelect={(id, el) => select({ kind: 'skill', id }, el)} />

          {/* The closing line (S19), above the footer; its last three words link to the services page. */}
          <p className="closing">
            This is the office behind my own work. <a href="https://www.jasminaziz.co.uk/services">See how I work</a>
          </p>
        </main>

        <Footer />

        {/* Back to top (deck S21): jasminaziz.co.uk's button, its arrow and its accessible name, in the office's tokens.
            Shown after 300px of scrolling at widths under 900px; last in the document and inside the wrapper the
            sheet makes inert. It scrolls smoothly unless the key's control is paused (which starts from the
            system's reduced-motion setting, as the consultancy's script reads it). The button hides itself once
            the page is at the top, so focus moves to the header's link first, without scrolling, and a keyboard or
            screen-reader user carries on from the top of the page (site-gates PN-5). */}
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
      {selection && <FileCard selection={selection} agents={agents} onClose={close} onLeave={dismiss} />}
    </>
  )
}
