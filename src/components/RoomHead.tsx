import type { ReactNode } from 'react'

type Props = {
  id: string            // the room id; the body it controls is `room-{id}-body`
  name: string          // the signed room name
  working: number       // desks working now: the bar's lime "{n} working" tag (S28b)
  note: string          // the signed note
  phone: boolean        // under 760px the head is the control; wider, it is the div it always was
  open: boolean
  anchor?: string       // an id for the head itself, where the room has no box of its own to carry one
  faces?: ReactNode     // a closed room's people, drawn small inside the control (phone only)
  onToggle: (id: string, head: HTMLElement) => void
}

// A room's head (build-plan.md v20): the bar in the room's colour with its name
// and, while a desk works, a white "{n} working" tag with the key's lime swatch
// in it, so lime never meets the Brand room's red (kit rule 3); under it
// the white band with the room's note. On a phone it is one real button that
// opens and closes the room (build-plan.md v7): aria-expanded says which,
// aria-controls names the body, a drawn chevron (no word) shows the state, and
// while the room is closed its people's faces sit inside the button, so a tap
// on them opens it and the keyboard reaches it the same way. The visible words
// are the button's name. At 761px and wider nothing collapses.
export function RoomHead({ id, name, working, note, phone, open, anchor, faces, onToggle }: Props) {
  const inner = (
    <>
      <span className="plate-name">{name}</span>
      {working > 0 && <span className="busy-tag"><i className="swatch lime" aria-hidden="true" />{working} working</span>}
      <span className="room-note">{note}</span>
    </>
  )
  if (!phone) return <div className="room-head" id={anchor}>{inner}</div>
  return (
    <button
      type="button"
      id={anchor}
      className="room-head disclose"
      aria-expanded={open}
      aria-controls={`room-${id}-body`}
      onClick={e => onToggle(id, e.currentTarget)}
    >
      {inner}
      <span className="chevron" aria-hidden="true" />
      {faces}
    </button>
  )
}
