import type { LiveState } from '../types'
import { office } from '../data'
import { relativeTime } from '../utils/time'

type Props = {
  live: LiveState
  checkedAt: Date | null
}

// Copy from the signed deck: S10 (eyebrow, H1, by-line), S22 (the lead, the
// purpose paragraph, the J4 line and the live pill's wording), S17 (the link;
// the hint is gone, the instruction lives by the desks). One column, top to
// bottom (build-plan.md v11): the lead is the largest text after the H1, the
// J4 line is the limit on "pass" and stays on the first screen at every width.
// The counts and the schedule line sit under the floor now (App.tsx). The pill
// is last in the document and sits at the top right of the band at 761px and
// wider, under the link on a phone; it is never removed when the fetch fails.
export function Header({ live, checkedAt }: Props) {
  const words = office.title.split(' ')
  const last = words.pop()

  return (
    <header className="bg-cobalt">
      <div className="wrap header-grid" style={{ paddingTop: 34, paddingBottom: 34 }}>
        <div className="header-copy">
          <p className="eyebrow">Welcome to</p>
          <h1 className="h1">{words.join(' ')} <span className="stroke">{last}</span></h1>
          <p className="byline">by {office.owner}</p>
          <p className="lead">
            Some of these agents are gates: checks I run before my own work goes out. I hold it until they pass.
          </p>
          <p className="purpose">
            The AI agents I've built, each at a desk doing one job.
          </p>
          <p className="lead-note">
            I keep the work back until a gate's own verdict is a pass, and each desk's card gives its condition. A pass is only that check's result. It carries no legal sign-off or clearance, and no guarantee.
          </p>
          <a href="https://www.jasminaziz.co.uk" className="header-link">More about the consultancy</a>
        </div>
        <div className="stats">
          {live === 'live' && (
            <span className="stat live-pill" role="status"><span className="ping" aria-hidden="true" />Live · refreshed {checkedAt ? relativeTime(checkedAt.toISOString()) : 'now'}</span>
          )}
          {live === 'sample' && (
            <span className="stat live-pill off" role="status">◌ Sample data, not live</span>
          )}
          {live === 'unavailable' && (
            <span className="stat live-pill off" role="status">◌ Live state unavailable{checkedAt ? `, tried ${relativeTime(checkedAt.toISOString())}` : ''}</span>
          )}
          {live === 'loading' && <span className="stat live-pill off" role="status">◌ Loading live state</span>}
        </div>
      </div>
    </header>
  )
}
