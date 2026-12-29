import { office } from '../data'
import { Prop } from './Props'

type Props = { selected: string | null; onSelect: (id: string, opener: HTMLElement) => void }

// Four spine drawings and four base widths, by position along the case, so the
// shelves look lived in; the books then grow a little so each compartment is
// filled to its end. A book's height follows its title, so the title always
// runs up the spine on one line (round 3). Two books on each shelf lean.
const SPINES = ['solid', 'tint', 'band', 'ink']
const WIDTHS = [34, 46, 40, 56]
const LEAN = [10, -12, 14, -9]

// What else stands on each shelf, by shelf id: a short horizontal stack, box
// files, a bookend, a globe, a clock, a small plant. Furniture, hidden from
// screen readers, with no title: the skills are the books. The first shelf
// has the box files and the globe as well, because with three shelves it is
// the long plank across the top of the case (build-plan.md v17). They go with
// the span: if a fourth shelf comes back, take them off again, or ten books
// and four pieces will not fit a half-width compartment.
const DRESSING: Record<string, Array<'stack' | 'bookend' | 'boxfiles' | 'globe' | 'succulent' | 'cactus'>> = {
  estate: ['bookend', 'succulent', 'boxfiles', 'globe'],
  build: ['stack', 'bookend'],
  client: ['bookend', 'cactus', 'stack'],
}

// The library (deck S7) as one bookcase (S18, rebuilt in round 3): three
// compartments since the S24 amendment of 10 December 2026 (the first across
// the top, two under it), one per shelf, each skill a book standing on its plank with its
// plain name running up the spine. Hover or focus pulls the book up and opens a
// level speech bubble with the name and the skill's own one-line description
// (S10), drawn by Bubble.tsx from the book's data-bubble attributes. The id
// stays on the card and in the accessible name. On a phone the books lie flat
// in a stack. The shelves carry no count (copy pass, 29 December 2026).
export function Library({ selected, onSelect }: Props) {
  let n = 0
  return (
    <section className="band" aria-labelledby="lib-h">
      <div className="section-head">
        <h2 id="lib-h">The library</h2>
        <p>Each book is a skill, which is a set of instructions I've written for Claude. It takes down the one it needs. Pick a book to see what it does.</p>
      </div>
      <div className="library">
        {office.shelves.map(shelf => {
          const books = office.skills.filter(k => k.shelf === shelf.id)
          if (!books.length) return null
          // The second book and the second from last lean, when the shelf has room for both.
          const leaning = books.length > 3 ? [1, books.length - 2] : [books.length - 1]
          const dressing = DRESSING[shelf.id] ?? ['bookend']
          return (
            <div key={shelf.id} className={`shelf shelf-${shelf.id}`} style={{ ['--sc' as string]: `var(--${shelf.colour})` }}>
              <div className="shelf-label">
                <span className="plate-name">{shelf.name}</span>
              </div>
              <div className="books">
                {books.map((k, j) => {
                  const i = n++
                  const lean = leaning.includes(j) ? LEAN[i % LEAN.length] : 0
                  const title = k.name ?? k.id
                  return (
                    <button
                      key={k.id}
                      type="button"
                      className={`book spine-${SPINES[i % SPINES.length]}${lean ? ` leaning ${lean > 0 ? 'right' : 'left'}` : ''}`}
                      style={{ ['--bw' as string]: `${WIDTHS[i % WIDTHS.length]}px`, ['--chars' as string]: title.length, ['--lean' as string]: `${lean}deg` }}
                      data-bubble="above"
                      data-bubble-title={title}
                      data-bubble-text={k.does}
                      aria-pressed={selected === k.id}
                      aria-label={`${title}${k.name ? `, ${k.id}` : ''}, ${shelf.name}. Open file card.`}
                      onClick={e => onSelect(k.id, e.currentTarget)}
                    >
                      <span className="spine"><span className="title">{title}</span></span>
                    </button>
                  )
                })}
                {dressing.map(kind => <Prop key={kind} kind={kind} />)}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
