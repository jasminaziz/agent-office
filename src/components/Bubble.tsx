import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// The speech bubble (build-plan.md v20). One bubble on the page at a time
// (S12), drawn in a layer above everything else on the floor and the shelves,
// so no room, wall or later desk can sit over it, and kept inside the window.
//
// Anything with a data-bubble attribute ("below" or "above") can open it: a
// desk, a sitter in the breakout space, a book. Its words come from that
// element's data-bubble-title, -text and -note attributes, so each element
// says what its bubble holds and this file only places it. It opens:
//   - on hover, and stays while the pointer is on the bubble itself (WCAG 1.4.13);
//   - on keyboard focus;
//   - for the working desk whose turn it is (`speaker`), when nothing is hovered
//     or focused. That one lets clicks through, so it never blocks a desk.
// Escape hushes a hover or focus bubble until the pointer moves again. The
// bubble turns to the other side of its element when its own side would leave
// the window, and slides sideways to stay 12px inside it. It is hidden from
// screen readers: what it says is also in the element's own name or on its
// card (a working desk's busy line is on its card while it works).

const GAP = 14      // between the element and the bubble
const EDGE = 12     // the nearest a bubble comes to the window's side

type Props = {
  speaker: string | null   // the working desk whose turn it is (App.tsx's useSpeaker)
  off: boolean             // no bubbles while the card is a sheet over the page (phone)
}
type Place = { left: number; top: number; side: 'above' | 'below'; tail: number }

export function BubbleLayer({ speaker, off }: Props) {
  const [hovered, setHovered] = useState<HTMLElement | null>(null)
  const [focused, setFocused] = useState<HTMLElement | null>(null)
  const [hushed, setHushed] = useState(false)
  const [place, setPlace] = useState<Place | null>(null)
  const [tick, setTick] = useState(0)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const anchorOf = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>('[data-bubble]') : null)
    const inBubble = (t: EventTarget | null) => t instanceof Node && !!box.current?.contains(t)
    const over = (e: PointerEvent) => {
      if (inBubble(e.target)) return
      const a = anchorOf(e.target)
      if (a) setHovered(a)
    }
    const out = (e: PointerEvent) => {
      const a = anchorOf(e.target)
      if (!a || inBubble(e.relatedTarget) || (e.relatedTarget instanceof Node && a.contains(e.relatedTarget))) return
      setHovered(h => (h === a ? null : h))
    }
    const focusIn = (e: FocusEvent) => setFocused(anchorOf(e.target))
    const focusOut = (e: FocusEvent) => { if (!anchorOf(e.relatedTarget)) setFocused(null) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setHushed(true) }
    const move = () => setHushed(false)
    document.addEventListener('pointerover', over)
    document.addEventListener('pointerout', out)
    document.addEventListener('focusin', focusIn)
    document.addEventListener('focusout', focusOut)
    document.addEventListener('keydown', key)
    document.addEventListener('pointermove', move)
    return () => {
      document.removeEventListener('pointerover', over)
      document.removeEventListener('pointerout', out)
      document.removeEventListener('focusin', focusIn)
      document.removeEventListener('focusout', focusOut)
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointermove', move)
    }
  }, [])

  const chosen = hushed ? null : hovered ?? focused
  const spoken = speaker ? document.querySelector<HTMLElement>(`.desk[data-agent="${CSS.escape(speaker)}"]`) : null
  const anchor = off ? null : chosen && chosen.isConnected ? chosen : spoken
  const open = anchor !== null

  // While a bubble is open, re-place it when the window changes size, when it
  // scrolls (so it can turn to stay on screen), and when the page under it
  // changes height (the live rows arriving move the desks). With none open,
  // nothing listens.
  useEffect(() => {
    if (!open) return
    let frame = 0
    const again = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => setTick(t => t + 1)) }
    window.addEventListener('resize', again)
    window.addEventListener('scroll', again, { passive: true })
    const watch = new ResizeObserver(again)
    watch.observe(document.body)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', again)
      window.removeEventListener('scroll', again)
      watch.disconnect()
    }
  }, [open])

  const passive = anchor !== null && anchor === spoken && anchor !== chosen
  const title = anchor?.dataset.bubbleTitle ?? ''
  const text = anchor?.dataset.bubbleText ?? ''
  const note = anchor?.dataset.bubbleNote ?? ''

  // Place the bubble from its element's box, once it has been drawn and can be measured.
  const measure = useCallback(() => {
    const b = box.current
    if (!anchor || !b || !anchor.isConnected) { setPlace(null); return }
    const r = anchor.getBoundingClientRect()
    if (!r.width && !r.height) { setPlace(null); return }   // in a closed room
    const w = b.offsetWidth
    const h = b.offsetHeight
    const vw = document.documentElement.clientWidth
    const vh = window.innerHeight
    const want = anchor.dataset.bubble === 'above' ? 'above' : 'below'
    const fitsBelow = r.bottom + GAP + h <= vh - 8
    const fitsAbove = r.top - GAP - h >= 8
    // A bubble the reader opened turns to stay in the window. The working desk's
    // own bubble keeps its side, so it never covers a room's note, and is read
    // where its desk is.
    const side = passive ? want : want === 'below' ? (fitsBelow || !fitsAbove ? 'below' : 'above') : (fitsAbove || !fitsBelow ? 'above' : 'below')
    const centre = r.left + r.width / 2
    const left = Math.min(Math.max(centre - w / 2, EDGE), Math.max(EDGE, vw - EDGE - w))
    const top = side === 'below' ? r.bottom + GAP : r.top - GAP - h
    const tail = Math.min(Math.max(centre - left, 18), w - 18)
    setPlace({ left: left + window.scrollX, top: top + window.scrollY, side, tail })
  }, [anchor, passive])

  useLayoutEffect(() => { measure() }, [measure, title, text, note, tick])

  if (!anchor) return null
  return createPortal(
    <div
      ref={box}
      className={`bubble ${place?.side ?? 'below'}${passive ? ' passive' : ''}`}
      aria-hidden="true"
      style={{ left: place?.left ?? 0, top: place?.top ?? 0, visibility: place ? 'visible' : 'hidden', ['--tail' as string]: `${place?.tail ?? 0}px` }}
      onPointerLeave={e => { if (!(e.relatedTarget instanceof Node && anchor.contains(e.relatedTarget))) setHovered(null) }}
    >
      {title && <b>{title}</b>}
      {text && <span>{text}</span>}
      {note && <span className="note">{note}</span>}
    </div>,
    document.body,
  )
}
