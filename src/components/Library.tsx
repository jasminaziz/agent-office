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
// screen readers, with no title: the skills are the books. The business shelf,
// with two books, has the most of it, spread along the plank.
const DRESSING: Record<string, Array<'stack' | 'tallstack' | 'bookend' | 'boxfiles' | 'clock' | 'globe' | 'succulent' | 'cactus'>> = {
  estate: ['bookend', 'succulent'],
  build: ['stack', 'bookend'],
  client: ['bookend', 'cactus', 'stack'],
  business: ['tallstack', 'bookend', 'boxfiles', 'globe', 'stack', 'clock'],
}

// The library (deck S7) as one bookcase (S18, rebuilt in round 3): four
// compartments, one per shelf, each skill a book standing on its plank with its
// plain name running up the spine. Hover or focus pulls the book up and opens a
// level speech bubble with the name and the skill's own one-line description
// (S10). The id stays on the card and in the accessible name. On a phone the
// books lie flat in a stack. Click a book for its card.
export function Library({ selected, onSelect }: Props) {
  let n = 0
  return (
    <section className="band" aria-labelledby="lib-h">
      <div className="section-head">
        <h2 id="lib-h">The library</h2>
        <p>Skills I wrote, shelved by job. A session takes down the one it needs. Click a book for its card.</p>
      </div>
      <div className="library">
        {office.shelves.map(shelf => {
          const books = office.skills.filter(k => k.shelf === shelf.id)
          if (!books.length) return null
          // The second book and the second from last lean, when the shelf has room for both.
          const leaning = books.length > 3 ? [1, books.length - 2] : [books.length - 1]
          const dressing = DRESSING[shelf.id] ?? ['bookend']
          return (
            <div key={shelf.id} className={`shelf shelf-${shelf.id}`} style={{ ['--sc' as string]: `var(--room-${shelf.colour})` }}>
              <div className="shelf-label">
                <span className="plate-name" style={{ ['--tc' as string]: `var(--room-${shelf.colour})` }}>{shelf.name}</span>
                <span className="room-note">{books.length} {books.length === 1 ? 'skill' : 'skills'}</span>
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
                      aria-pressed={selected === k.id}
                      aria-label={`${title}${k.name ? `, ${k.id}` : ''}, ${shelf.name}. Open file card.`}
                      onClick={e => onSelect(k.id, e.currentTarget)}
                    >
                      <span className="bubble" aria-hidden="true"><b>{title}</b>{k.does}</span>
                      <span className="spine"><span className="title">{title}</span></span>
                    </button>
                  )
                })}
                {dressing.map(kind => kind === 'tallstack' ? <Prop key={kind} kind="stack" className="tall" /> : <Prop key={kind} kind={kind} />)}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
