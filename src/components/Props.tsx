// The props: plants and furniture drawn in CSS from the office tokens (round 3).
// Each is one span with four empty children the stylesheet shapes, hidden from
// screen readers, because a prop carries no information. Plants: monstera,
// snake plant, pothos on a shelf, cactus, fern, succulent, dracaena, topiary. Furniture:
// desk lamp, drafting table, armchair, rug, window, pendant light, high table, stool, floor lamp, a shelving unit, a round table, a chair,
// the two sides of the breakout's L-shaped sofa (build-plan.md v9), and the bookcase's stack, bookend, box files, clock and globe.
// The walls' furniture (whiteboard, filing cabinet, coat stand, printer, noticeboard, mood board, the framed picture, the fig and the shelf cactus) left with build-plan.md v11.
export type PropKind =
  | 'monstera' | 'snakeplant' | 'pothos' | 'cactus' | 'fern' | 'succulent' | 'dracaena' | 'topiary'
  | 'lamp' | 'drafting' | 'armchair' | 'rug' | 'window' | 'pendant' | 'hightable' | 'stool' | 'floorlamp' | 'shelves'
  | 'cafetable' | 'chair' | 'sofa' | 'sofaend'
  | 'stack' | 'bookend' | 'boxfiles' | 'clock' | 'globe'

export function Prop({ kind, className }: { kind: PropKind; className?: string }) {
  return (
    <span className={`prop ${kind}${className ? ` ${className}` : ''}`} aria-hidden="true">
      <i /><i /><i /><i />
    </span>
  )
}
