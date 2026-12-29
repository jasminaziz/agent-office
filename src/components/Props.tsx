// The bookcase's furniture (build-plan.md v20): a bookend, a short stack of
// flat books, two box files, a globe, a succulent and a cactus, drawn in CSS
// from the tokens and hidden from screen readers, because furniture carries no
// information. The furniture that used to stand in the rooms went with the old
// floor; the floor's furniture is now drawn in cast.ts.
export type PropKind = 'stack' | 'bookend' | 'boxfiles' | 'globe' | 'succulent' | 'cactus'

export function Prop({ kind }: { kind: PropKind }) {
  return (
    <span className={`prop ${kind}`} aria-hidden="true">
      <i /><i /><i /><i />
    </span>
  )
}
