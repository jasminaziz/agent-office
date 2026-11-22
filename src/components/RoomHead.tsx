import type { ReactNode } from 'react'

type Props = {
  id: string           // the room id; the body it controls is `room-{id}-body`
  name: string         // the signed room name
  busy?: boolean       // a desk in the room is working: the nameplate's pulsing dot
  note: ReactNode      // the signed count and note
  phone: boolean       // under 760px the head is the control; wider, it is the div it always was
  open: boolean
  onToggle: (id: string, head: HTMLElement) => void
}

// A room's header (round 3's nameplate and note). On a phone it is one real
// button that opens and closes the room (build-plan.md v7): aria-expanded says
// which, aria-controls names the body, and a drawn chevron (no word) shows the
// state. The signed name, count and note are the button's text, so the
// accessible name is the header as read. At 761px and wider nothing collapses
// and the header is not a control.
export function RoomHead({ id, name, busy, note, phone, open, onToggle }: Props) {
  const inner = (
    <>
      <span className="plate-name">
        {name}
        {busy && <span className="plate-dot" aria-hidden="true" />}
      </span>
      <span className="room-note">{note}</span>
    </>
  )
  if (!phone) return <div className="room-head">{inner}</div>
  return (
    <button
      type="button"
      className="room-head disclose"
      aria-expanded={open}
      aria-controls={`room-${id}-body`}
      onClick={e => onToggle(id, e.currentTarget)}
    >
      {inner}
      <span className="chevron" aria-hidden="true" />
    </button>
  )
}
